import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { CreateDidDto } from './dto/create-did.dto'
import { UpdateDidDto } from './dto/update-did.dto'
import { UsersDidsService } from '../users-dids/users-dids.service'
import {
  DeletionResponseDto,
  MetaDto,
  PaginatedResponseDto,
  PaginationAndUnreadDto,
  PaginationDto,
} from '../common'
import {
  AttachmentObjectDto,
  CreateMessageDto,
  MessagesService,
} from '../messages'
import { ContactsService } from '../contacts/contacts.service'
import { CreateContactDto } from '../contacts/dto'
import { Holidays, Keywords, Users, WorkingDays } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { CreateUsersDidsDto } from '../users-dids/dto/create-users-dids.dto'
import {
  ActivityHistoryService,
  ActionsEnum,
  ActivityHistoryDto,
} from '../activity-history'
import { CreateHolidaysDto } from 'src/auto-responder/dto/create-holidays.dto'
import { CreateKeywordsDto } from 'src/auto-responder/dto/create-keywords.dto'
import { AutoResponderService } from 'src/auto-responder/auto-responder.service'
import { CreateWorkingDaysDto } from 'src/auto-responder/dto/create-working-days.dto'
import {
  AddGroupContactDto,
  BulkGroupDto,
  CreateGroupDto,
  GroupsService,
  UpdateGroupDto,
} from '../groups'
import * as json2csv from 'json2csv'
import { Response } from 'express'

@Injectable()
export class DidsService {
  constructor(
    private readonly usersDidsService: UsersDidsService,
    private readonly messagesService: MessagesService,
    private readonly contactsService: ContactsService,
    private readonly prismaService: PrismaService,
    private readonly activityHistoryService: ActivityHistoryService,
    private readonly autoResponderService: AutoResponderService,
    private readonly groupsService: GroupsService,
  ) {}

  public async create(createDidDto: CreateDidDto, userId: number) {
    const data = {
      ...createDidDto,
      tn: createDidDto.did,
    }
    const did = await this.prismaService.dids.create({ data })
    this.activityHistoryService.create(
      new ActivityHistoryDto(
        did.did,
        ActionsEnum.DID_CREATED,
        did.createdAt,
        did.companyId,
      ),
    )
    const userDidsDto = new CreateUsersDidsDto()
    userDidsDto.didId = did.id
    userDidsDto.userId = userId
    await this.usersDidsService.create(userDidsDto)
    return did
  }

  public async createOrAssignDid(createDidDto: CreateDidDto, userId: number) {
    const didExists = await this.findByDid(createDidDto.did)
    let didId = 0
    if (didExists) {
      didId = didExists.id
    } else {
      const data = {
        ...createDidDto,
        tn: createDidDto.did,
      }
      const did = await this.prismaService.dids.create({ data })
      this.activityHistoryService.create(
        new ActivityHistoryDto(
          did.did,
          ActionsEnum.DID_CREATED,
          did.createdAt,
          did.companyId,
        ),
      )
      didId = did.id
    }
    const userDidsDto = new CreateUsersDidsDto()
    userDidsDto.didId = didId
    userDidsDto.userId = userId
    await this.usersDidsService.create(userDidsDto)
    return await this.prismaService.dids.findFirst({
      where: {
        id: didId,
      },
    })
  }

  public findAll() {
    return this.prismaService.dids.findMany({
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number) {
    const did = await this.prismaService.dids.findUnique({
      where: {
        id,
      },
    })
    if (!did) {
      throw new NotFoundException('DID not found')
    }
    return did
  }

  public async findByDid(did: string) {
    return await this.prismaService.dids.findFirst({
      where: {
        did,
      },
      include: {
        companies: {
          select: {
            name: true,
            email: true,
            createdAt: true,
          },
        },
        UsersDids: {
          select: {
            users: true,
          },
        },
      },
    })
  }

  public async findByCompanyId(companyId: number) {
    return await this.prismaService.dids.findMany({
      where: {
        companyId,
      },
      include: {
        companies: {
          select: {
            name: true,
            email: true,
            createdAt: true,
          },
        },
        UsersDids: {
          select: {
            users: true,
          },
        },
      },
    })
  }

  public async findByUserId(userId: number) {
    return await this.usersDidsService.findByUserId(userId)
  }

  public async findByUserAndDidId(userId: number, didId: number) {
    return await this.usersDidsService.findByUserAndDidId(userId, didId)
  }

  public async update(id: number, updateDidDto: UpdateDidDto) {
    await this.findOne(id)
    const { did } = updateDidDto
    if (did) {
      await this.validateDIDsAvailability([did])
    }
    const updatedDid = await this.prismaService.dids.update({
      where: {
        id,
      },
      data: {
        ...updateDidDto,
        tn: updateDidDto.did,
      },
    })
    this.activityHistoryService.create(
      new ActivityHistoryDto(
        updatedDid.did,
        ActionsEnum.DID_UPDATED,
        updatedDid.updatedAt,
        updatedDid.companyId,
      ),
    )
    return updatedDid
  }

  public async remove(id: number) {
    const did = await this.prismaService.dids.delete({
      where: {
        id,
      },
    })

    await this.prismaService.usersDids.deleteMany({
      where: {
        didId: id,
      },
    })

    this.activityHistoryService.create(
      new ActivityHistoryDto(
        did.did,
        ActionsEnum.DID_DELETED,
        new Date(),
        did.companyId,
      ),
    )
    return new DeletionResponseDto(id)
  }

  public async findMessagesByUserAndDidId(
    userId: number,
    didId: number,
    paginationAndUnreadDto: PaginationAndUnreadDto,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    await this.usersDidsService.findByUserAndDidId(userId, didId)
    return await this.messagesService.fetchMessagesByContact(
      didId,
      paginationAndUnreadDto,
    )
  }

  public async findAllContactsByDidId(
    userId: number,
    didId: number,
    paginationDto: PaginationDto,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    await this.usersDidsService.findByUserAndDidId(userId, didId)
    return await this.contactsService.findAllContactsByDidId(
      didId,
      paginationDto,
    )
  }

  // public async findAllContactsByUserAndDidId(
  //   userId: number,
  //   didId: number,
  //   paginationDto: PaginationDto,
  // ) {
  //   // Checking if didId belongs to the user, if not then throw 404
  //   await this.usersDidsService.findByUserAndDidId(userId, didId)
  //   return await this.contactsService.findAllContactsByUserAndDidId(
  //     userId,
  //     didId,
  //     paginationDto,
  //   )
  // }

  public async createContactByUserAndDidId(
    user: Users,
    didId: number,
    createContactDto: CreateContactDto,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    await this.usersDidsService.findByUserAndDidId(user.id, didId)

    return await this.contactsService.createContactByUserAndDidId(
      user,
      didId,
      createContactDto,
    )
  }

  public async findUserByDidNumber(number: string) {
    return this.prismaService.dids.findFirst({
      where: {
        did: number,
      },
    })
  }

  public async validateDIDsAvailability(dids: string[]) {
    const did = await this.prismaService.dids.findMany({
      where: {
        did: {
          in: dids,
        },
      },
    })

    const existingDIDs = did.map(d => d.did)
    if (existingDIDs.length > 0) {
      throw new BadRequestException(`DID(s) already in use: ${existingDIDs}`)
    }
  }

  public async createHolidayByDid(
    didId: number,
    createHolidaysDto: CreateHolidaysDto,
  ) {
    return await this.autoResponderService.createHolidayByDid(
      didId,
      createHolidaysDto,
    )
  }

  public async findHolidaysByDidId(didId: number): Promise<Holidays[]> {
    return await this.autoResponderService.findHolidayByDidId(didId)
  }

  public async createKeywordsByDid(
    didId: number,
    createKeywordsDto: CreateKeywordsDto,
  ) {
    return await this.autoResponderService.createKeywordsByDid(
      didId,
      createKeywordsDto,
    )
  }

  public async findKeywordsByDidId(didId: number): Promise<Keywords[]> {
    return await this.autoResponderService.findKeywordsByDidId(didId)
  }

  public async createWorkingDaysAndHoursByDid(
    didId: number,
    createWorkingDaysDto: CreateWorkingDaysDto,
  ) {
    return await this.autoResponderService.createWorkingDaysAndHoursByDid(
      didId,
      createWorkingDaysDto,
    )
  }

  public async findWorkingDaysAndHoursByDidId(
    didId: number,
  ): Promise<WorkingDays[]> {
    return await this.autoResponderService.findWorkingDaysAndHoursByDid(didId)
  }

  public async validateAndUploadMultipleContacts(
    user: Users,
    didId: number,
    file,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    await this.usersDidsService.findByUserAndDidId(user.id, didId)
    return await this.contactsService.validateAndUploadMultipleContacts(
      user,
      didId,
      file,
    )
  }

  public async createGroupByDidId(
    user: Users,
    senderDidId: number,
    createGroupDto: CreateGroupDto,
  ) {
    const { name, phoneNumber } = createGroupDto
    try {
      // Checking if didId belongs to the user, if not then throw 404
      const sender = await this.usersDidsService.findByUserAndDidId(
        user.id,
        senderDidId,
      )

      await this.contactsService.validateContactsByDidIdAndPhoneNumber(
        senderDidId,
        phoneNumber,
      )

      // Create group
      const group = await this.groupsService.createGroup(user.id, name)
      const groupId = group.id
      // Add sender number in the group as well
      await this.groupsService.addContactsToGroups(groupId, sender.did)
      await this.groupsService.saveGroupAndDID(groupId, senderDidId)
      let textifyRecipients = []
      let uniquePhoneNumbers = [...new Set(phoneNumber)]
      // Added contacts against group
      for (let recipientNumber of uniquePhoneNumbers) {
        await this.groupsService.addContactsToGroups(groupId, recipientNumber)
        // Check for textify Recipients
        const existingDID: any =
          await this.usersDidsService.findUserByDidNumber(recipientNumber)
        if (existingDID?.length > 0) {
          textifyRecipients.push(existingDID[0])
        }
      }

      // Check if any of the contacts are textify users
      // if yes, then save contacts and group against their dids as well
      for (let recipient of textifyRecipients) {
        const { userId, companyId, didId, did } = recipient
        const filteredNumbers = uniquePhoneNumbers.filter(
          number => number !== did,
        )
        for (let number of filteredNumbers) {
          // Check if receiver has added sender as a contact
          let contact = await this.contactsService.findContactByUserIdAndDidId(
            userId,
            didId,
            number,
          )

          // Save contact first if it doesn't exist on recipient side
          if (!contact) {
            const createContactDto = new CreateContactDto()
            createContactDto.phoneNumber = number
            contact = await this.contactsService.createContact(
              userId,
              companyId,
              didId,
              createContactDto,
            )
          }
        }
        await this.groupsService.saveGroupAndDID(groupId, didId)
      }
      return group
    } catch (err) {
      throw new BadRequestException(err)
    }
  }

  public async findAllGroupsByDidId(
    userId: number,
    didId: number,
    paginationAndUnreadDto: PaginationAndUnreadDto,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    const sender = await this.usersDidsService.findByUserAndDidId(userId, didId)
    //return await this.groupsService.findAllGroupsByDidId(sender.did, didId, paginationDto)
    const { limit } = paginationAndUnreadDto
    const groups: any = await this.groupsService.findAllGroupsByDidId(
      didId,
      paginationAndUnreadDto,
    )
    if (groups) {
      const mappedNumbers = groups.map(group =>
        group.Messages.map(message => message && message.did.did),
      )
      const phoneNumbers = mappedNumbers
        .flat()
        .filter(did => did !== sender.did)
      const contacts =
        await this.contactsService.findContactByDidIdAndPhoneNumber(
          didId,
          phoneNumbers,
        )
      // Convert array of objects to key-value pair object
      const contactMap = {}
      contacts.forEach(contact => {
        contactMap[contact.phoneNumber] = contact
      })
      const groupIds = []
      for (let group of groups) {
        for (let message of group.Messages) {
          const didNumber = message?.did?.did
          if (didNumber !== sender.did) {
            message['contacts'] = contactMap[didNumber]
          }
          // ;(message as any).unreadCount = await this.prismaService.messages.count(
          //   {
          //     where: {
          //       didId,
          //       readAt: null,
          //       groupId: group.id,
          //     },
          //   },
          // )
        }
        for (let groupDID of group.GroupsDids) {
          group['unreadCount'] = groupDID?.unreadCount
        }
        delete group.GroupsDids
        groupIds.push(group.id)
      }
    }
    const metaDto: any = new MetaDto()
    metaDto.totalUnread =
      await this.groupsService.fetchTotalUnreadMessagesByDid(didId)
    metaDto.totalCount = await this.groupsService.findGroupsCountByDidId(didId)
    metaDto.count = groups ? groups.length : 0
    metaDto.page = paginationAndUnreadDto.page
    metaDto.limit = paginationAndUnreadDto.limit
    metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
    return new PaginatedResponseDto(groups, metaDto)
  }

  public async findAllContactsByGroupAndDidId(
    userId: number,
    didId: number,
    groupId: number,
    paginationDto: PaginationDto,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    const usersDids = await this.usersDidsService.findByUserAndDidId(
      userId,
      didId,
    )
    return await this.groupsService.findAllContactsByGroupAndDidId(
      usersDids.did,
      didId,
      groupId,
      paginationDto,
    )
  }

  async addContactsByGroupAndDidId(
    userId: number,
    didId: number,
    groupId: number,
    addGroupContactDto: AddGroupContactDto,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    await this.usersDidsService.findByUserAndDidId(userId, didId)
    await this.groupsService.findGroupByDidId(didId, groupId)
    const { phoneNumber } = addGroupContactDto
    let uniquePhoneNumbers = [...new Set(phoneNumber)]
    await this.contactsService.validateContactsByDidIdAndPhoneNumber(
      didId,
      uniquePhoneNumbers,
    )
    let textifyRecipients = []
    //
    uniquePhoneNumbers = await this.groupsService.skipExistingNumbers(
      groupId,
      uniquePhoneNumbers,
    )
    // Added contacts against group
    for (let recipientNumber of uniquePhoneNumbers) {
      await this.groupsService.addContactsToGroups(groupId, recipientNumber)
      // Check for textify Recipients
      const existingDID: any = await this.usersDidsService.findUserByDidNumber(
        recipientNumber,
      )
      if (existingDID?.length > 0) {
        textifyRecipients.push(existingDID[0])
      }
    }

    // Check if any of the contacts are textify users
    // if yes, then save contacts and group against their dids as well
    for (let recipient of textifyRecipients) {
      const { userId, companyId, didId, did } = recipient
      const filteredNumbers = uniquePhoneNumbers.filter(
        number => number !== did,
      )
      for (let number of filteredNumbers) {
        // Check if receiver has added sender as a contact
        let contact = await this.contactsService.findContactByUserIdAndDidId(
          userId,
          didId,
          number,
        )

        // Save contact first if it doesn't exist on recipient side
        if (!contact) {
          const createContactDto = new CreateContactDto()
          createContactDto.phoneNumber = number
          contact = await this.contactsService.createContact(
            userId,
            companyId,
            didId,
            createContactDto,
          )
        }
      }
      await this.groupsService.saveGroupAndDID(groupId, didId)
    }
    return 'Contact(s) added successfully'
  }

  public async updateGroupById(
    userId: number,
    didId: number,
    groupId: number,
    updateGroupDto: UpdateGroupDto,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    await this.usersDidsService.findByUserAndDidId(userId, didId)
    await this.groupsService.findGroupByDidId(didId, groupId)
    return await this.groupsService.updateGroupById(groupId, updateGroupDto)
  }

  public async sendGroupMessageById(
    userId: number,
    didId: number,
    groupId: number,
    createMessageDto: CreateMessageDto,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    const senderDid = await this.usersDidsService.findByUserAndDidId(
      userId,
      didId,
    )
    await this.groupsService.findGroupByDidId(didId, groupId)
    const recipients = await this.groupsService.findContactsByGroupId(groupId)
    const mapped = recipients.map(rec => rec.phoneNumber)
    const recipientsNumber = mapped.filter(number => number !== senderDid.did)
    createMessageDto.userId = userId
    createMessageDto.companyId = senderDid.companyId
    createMessageDto.didId = senderDid.id
    createMessageDto.groupId = groupId
    const groupMessage = await this.messagesService.sendGroupMessage(
      senderDid.did,
      recipientsNumber,
      createMessageDto,
    )
    if (groupMessage) {
      await this.prismaService.groups.update({
        data: {
          updatedAt: new Date(),
        },
        where: {
          id: groupId,
        },
      })
      await this.groupsService.updateUnreadCountByGroupId(senderDid.id, groupId)
      this.sendEmailToGroupMembers(
        recipientsNumber,
        senderDid.did,
        groupId,
        createMessageDto.content,
      )
    }
    await this.groupsService.sendWebSocketMessage(
      userId,
      didId,
      groupId,
      senderDid.id,
    )
    return groupMessage
  }

  public async getGroupMessagesById(
    userId: number,
    didId: number,
    groupId: number,
    paginationDto: PaginationDto,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    const senderDid = await this.usersDidsService.findByUserAndDidId(
      userId,
      didId,
    )
    await this.groupsService.findGroupByDidId(didId, groupId)
    await this.groupsService.markMessagesAsReadByDIDAndGroupId(groupId, didId)
    const messages = await this.messagesService.getGroupMessagesById(
      groupId,
      paginationDto,
    )
    // const mappedDIDs = messages.map(message => message.didId)
    // const filteredDIDs = mappedDIDs.filter(did => did != didId)
    // const didPhoneNumbers = await this._getPhoneNumbersByDID(filteredDIDs)
    const mappedNumbers = messages.map(message => message.did.did)
    const phoneNumbers = mappedNumbers.filter(did => did != senderDid.did)
    const contacts =
      await this.contactsService.findContactByDidIdAndPhoneNumber(
        didId,
        phoneNumbers,
      )
    // Convert array of objects to key-value pair object
    const contactMap = {}
    contacts.forEach(contact => {
      contactMap[contact.phoneNumber] = contact
    })
    for (let message of messages) {
      const didNumber = message?.did?.did
      if (didNumber !== senderDid.did) {
        message['contacts'] = contactMap[didNumber]
      }
      if (message.Attachments.length) {
        message['fileLocations'] = []
        message.Attachments.forEach(attachment => {
          message['fileLocations'].push(
            `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com${attachment.s3ObjectKey}`,
          )
        })
      }
      if (message.users) {
        message['username'] = message.users.username
      }
      delete message.Attachments
      delete message.users
    }

    const { limit } = paginationDto

    const metaDto = new MetaDto()
    metaDto.totalCount = await this.messagesService.getGroupMessagesCountById(
      groupId,
    )
    metaDto.count = messages.length
    metaDto.page = paginationDto.page
    metaDto.limit = paginationDto.limit
    metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
    return new PaginatedResponseDto(messages, metaDto)
  }

  private async _getPhoneNumbersByDID(dids: number[]) {
    return await this.prismaService.dids.findMany({
      select: {
        did: true,
      },
      where: {
        id: {
          in: dids,
        },
      },
    })
  }

  // public async exportContactsByUserIdAndDidId(
  //   res: Response,
  //   userId: number,
  //   didId: number,
  // ) {
  //   try {
  //     const data =
  //       await this.contactsService.exportContactsByUserIdAndDidIdForExport(
  //         userId,
  //         didId,
  //       )
  //     if (data.length === 0) {
  //       throw new BadRequestException('No Contacts found to be exported')
  //     }
  //     let csv = json2csv.parse(data)
  //     csv = csv.replaceAll('"', '')
  //     const filename = 'Contacts_Export_' + Date.now()
  //     // Set response headers for download
  //     res.setHeader(
  //       'Content-disposition',
  //       `attachment; filename=${filename}.csv`,
  //     )
  //     res.set('Content-Type', 'text/csv')
  //     // Send the CSV data as a response
  //     res.status(200).send(csv)
  //   } catch (error) {
  //     throw new BadRequestException(error.message)
  //   }
  // }

  public async exportContactsByDidId(
    user: Users,
    res: Response,
    didId: number,
  ) {
    try {
      // Checking if didId belongs to the user, if not then throw 404
      await this.usersDidsService.findByUserAndDidId(user.id, didId)
      const data = await this.contactsService.exportContactsByDidIdForExport(
        didId,
      )
      if (data.length === 0) {
        throw new BadRequestException('No Contacts found to be exported')
      }
      let csv = json2csv.parse(data)
      csv = csv.replaceAll('"', '')
      const filename = 'Contacts_Export_' + Date.now()
      // Set response headers for download
      res.setHeader(
        'Content-disposition',
        `attachment; filename=${filename}.csv`,
      )
      res.set('Content-Type', 'text/csv')
      // Send the CSV data as a response
      res.status(200).send(csv)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  async deleteContactByGroupAndDidId(
    userId: number,
    didId: number,
    groupId: number,
    contactId: number,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    await this.usersDidsService.findByUserAndDidId(userId, didId)
    const groupDID = await this.groupsService.findGroupByDidId(didId, groupId)
    if (groupDID?.groups?.createdBy) {
      const usersDIDs = await this.usersDidsService.findDidIdsByUserId(
        groupDID?.groups?.createdBy,
      )
      if (!usersDIDs.includes(didId)) {
        throw new BadRequestException('Only group Admin can remove the contact')
      }
    }
    const contact = await this.groupsService.findGroupContactById(contactId)
    const contactDID = await this.messagesService.isTextifyUser(
      contact.phoneNumber,
    )
    await this.groupsService.deleteGroupContactById(
      groupId,
      contact.phoneNumber,
      contactDID ? contactDID.id : null,
    )
    return new DeletionResponseDto(groupId)
  }

  async deleteGroupById(
    user: Users,
    didId: number,
    groupId: number,
    backup: string,
  ) {
    const userId = user.id
    // Checking if didId belongs to the user, if not then throw 404
    await this.usersDidsService.findByUserAndDidId(userId, didId)
    const groupDID = await this.groupsService.findGroupByDidId(didId, groupId)
    const groupName = groupDID.groups.name
    if (groupDID?.groups?.createdBy) {
      const usersDIDs = await this.usersDidsService.findDidIdsByUserId(
        groupDID?.groups?.createdBy,
      )
      if (!usersDIDs.includes(didId)) {
        throw new BadRequestException(
          'Only group Admin can remove: ' + groupName,
        )
      }
    }
    const contacts = await this.groupsService.findContactsByGroupId(groupId)
    if (backup && backup === 'true') {
      if (!user.email) {
        throw new BadRequestException(
          `No email found to send backup, please enter your email from profile and re-try`,
        )
      }

      const content = await this.createCsvOfGroupsConversationHistory(
        user,
        groupId,
        groupName,
      )

      const attachment = new AttachmentObjectDto(
        groupName + '_conversation_backup',
        content,
      )
      await this.messagesService.sendConversationsInEmail(user, [attachment])
    }
    for (let contact of contacts) {
      const contactDID = await this.messagesService.isTextifyUser(
        contact.phoneNumber,
      )
      await this.groupsService.deleteGroupContactById(
        groupId,
        contact.phoneNumber,
        contactDID ? contactDID.id : null,
      )
    }
    await this.messagesService.deleteGroupMessagesById(groupId)
    await this.groupsService.deleteGroupById(groupId)
    return new DeletionResponseDto(groupId)
  }

  async deleteGroupsInBulk(
    user: Users,
    didId: number,
    bulkGroupDto: BulkGroupDto,
    backup: string,
  ) {
    const { groupId } = bulkGroupDto
    await this.usersDidsService.findByUserAndDidId(user.id, didId)
    // For saving group names against ID
    const groupsKeyValue: Record<string, any> = {}
    for (let id of groupId) {
      const groupDID = await this.groupsService.findGroupByDidId(didId, id)
      const groupName = groupDID.groups.name
      if (groupDID?.groups?.createdBy) {
        const usersDIDs = await this.usersDidsService.findDidIdsByUserId(
          groupDID?.groups?.createdBy,
        )
        if (!usersDIDs.includes(didId)) {
          throw new BadRequestException(
            'Only group Admin can remove: ' + groupName,
          )
        }
      }
      groupsKeyValue[id] = groupName
    }
    let attachmentObjectDto = []
    for (let id of groupId) {
      const contacts = await this.groupsService.findContactsByGroupId(id)
      if (backup && backup === 'true') {
        if (!user.email) {
          throw new BadRequestException(
            `No email found to send backup, please enter your email from profile and re-try`,
          )
        }
        const content = await this.createCsvOfGroupsConversationHistory(
          user,
          id,
          groupsKeyValue[id],
        )
        const attachment = new AttachmentObjectDto(
          groupsKeyValue[id] + '_conversation_backup',
          content,
        )
        attachmentObjectDto.push(attachment)
      }
      for (let contact of contacts) {
        const contactDID = await this.messagesService.isTextifyUser(
          contact.phoneNumber,
        )
        await this.groupsService.deleteGroupContactById(
          id,
          contact.phoneNumber,
          contactDID ? contactDID.id : null,
        )
      }
      await this.messagesService.deleteGroupMessagesById(id)
      await this.groupsService.deleteGroupById(id)
    }
    // Send All attachments in one email
    if (attachmentObjectDto.length > 0) {
      await this.messagesService.sendConversationsInEmail(
        user,
        attachmentObjectDto,
      )
    }
    return new DeletionResponseDto(null)
  }

  async isDIDTaken(did: string) {
    let dids = [did]
    if (did.startsWith('+1')) {
      dids.push(did.replace('+1', ''))
    }
    const found = await this.prismaService.dids.findFirst({
      where: {
        did: {
          in: dids,
        },
      },
    })
    if (found) {
      throw new BadRequestException(`DID is taken`)
    } else {
      return {
        message: 'DID is available',
      }
    }
  }

  public async deleteDidsByUserId(userId: number) {
    await this.usersDidsService.deleteDidsByUserId(userId)
  }

  public async exportConversationsByContactId(
    res: Response,
    user: Users,
    didId: number,
    groupId: number,
    startDate?: string,
    endDate?: string,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    await this.usersDidsService.findByUserAndDidId(user.id, didId)
    const groupDID = await this.groupsService.findGroupByDidId(didId, groupId)
    const groupName = groupDID.groups.name
    try {
      let csv = await this.createCsvOfGroupsConversationHistory(
        user,
        groupId,
        groupName,
        startDate,
        endDate,
      )
      // csv = csv.replaceAll('"', '')
      const filename = groupName + '_conversations_export_' + Date.now()
      // Set response headers for download
      res.setHeader(
        'Content-disposition',
        `attachment; filename=${filename}.csv`,
      )
      res.set('Content-Type', 'text/csv')
      // Send the CSV data as a response
      res.status(200).send(csv)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async createCsvOfGroupsConversationHistory(
    user: Users,
    groupId: number,
    groupName: string,
    startDate?: string,
    endDate?: string,
  ) {
    const backupMessages: any =
      await this.groupsService.findAllMessagesByGroupIds(
        user.id,
        [groupId],
        startDate,
        endDate,
      )
    let content = null
    if (backupMessages.length > 0) {
      content = json2csv.parse(backupMessages)
    } else {
      content =
        `No conversation history found against the requested group: ` +
        groupName
    }
    return content
  }

  public async removeUsersIdFromDidId(userId: number, didId: number) {
    return await this.usersDidsService.removeUsersIdFromDidId(userId, didId)
  }

  async sendEmailToGroupMembers(
    receipientNumbers: string[],
    senderNumber: string,
    groupId: number,
    content: string,
  ) {
    for (let recipientNumber of receipientNumbers) {
      const receiver: any = await this.usersDidsService.findUserByDidNumber(
        recipientNumber,
      )
      for (let rec of receiver) {
        this.contactsService.sendNewMessageEmail(
          rec.userId,
          {
            phoneNumber: senderNumber,
          },
          rec.did,
          content,
          groupId,
        )
      }
    }
  }
}
