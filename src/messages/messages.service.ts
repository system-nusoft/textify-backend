import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import { CreateMessageDto } from './dto/create-message.dto'
import {
  MetaDto,
  PaginatedResponseDto,
  PaginationAndUnreadDto,
  PaginationDto,
} from '../common'
import { CreateVoipDto, VoipService } from '../voip'
import { Contacts, Dids, Prisma, Users } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { EmailService } from '../notification/email.service'
import * as json2csv from 'json2csv'
import { AttachmentObjectDto } from './dto'
import * as AWS from 'aws-sdk'
import { WebSocketMessageDto, WebSocketsService } from '../websockets'
import { CONSTANTS } from '../app.constants'
import { StripeSubscriptionsService } from '../stripe-subscriptions'

@Injectable()
export class MessagesService {
  private logger = new Logger(MessagesService.name)
  constructor(
    private readonly voipService: VoipService,
    private readonly prismaService: PrismaService,
    private readonly emailService: EmailService,
    private readonly webSocketsService: WebSocketsService,
    private readonly stripeSubscriptionService: StripeSubscriptionsService,
  ) {
    prismaService.$on<any>('query', (event: Prisma.QueryEvent) => {
      console.log('Query: ' + event.query)
      console.log('Params:' + event.params)
      console.log('Duration: ' + event.duration + 'ms')
    })
  }

  async fetchMessagesByContact(
    didId: number,
    paginationAndUnreadDto: PaginationAndUnreadDto,
  ) {
    const { search, limit, unread } = paginationAndUnreadDto
    let unreadFlag = false
    if (unread && unread === 'true') {
      unreadFlag = true
    }
    const metaDto: any = new MetaDto()
    let messages: string | any[]

    const [messagesPromise, totalCountPromise, totalUnreadPromise] = search
      ? [
          this.searchMessages(didId, paginationAndUnreadDto, unreadFlag),
          this.searchMessagesCount(didId, search, unreadFlag),
          this.fetchTotalUnreadMessagesByDidAndGroupId(didId),
        ]
      : [
          this.fetchLatestMessagesByContact(
            didId,
            paginationAndUnreadDto,
            unreadFlag,
          ),
          this.fetchLatestMessagesCountByContact(didId, unreadFlag),
          this.fetchTotalUnreadMessagesByDidAndGroupId(didId),
        ]

    const [messagesResult, totalCount, totalUnread] = await Promise.all([
      messagesPromise,
      totalCountPromise,
      totalUnreadPromise,
    ])

    messages = messagesResult
    metaDto.totalCount = totalCount
    metaDto.totalUnread = totalUnread

    // if (search) {
    //   messages = await this.searchMessages(
    //     didId,
    //     paginationAndUnreadDto,
    //     unreadFlag,
    //   )
    //   metaDto.totalCount = await this.searchMessagesCount(
    //     didId,
    //     search,
    //     unreadFlag,
    //   )
    // } else {
    //   messages = await this.fetchLatestMessagesByContact(
    //     didId,
    //     paginationAndUnreadDto,
    //     unreadFlag,
    //   )
    //   metaDto.totalCount = await this.fetchLatestMessagesCountByContact(
    //     didId,
    //     unreadFlag,
    //   )
    // }
    // metaDto.totalUnread = await this.fetchTotalUnreadMessagesByDidAndGroupId(
    //   didId,
    // )

    const contactIds = messages
      .filter(message => message.contactId !== null)
      .map(message => message.contactId)
    const scheduledMessages = await this.findScheduledMessagesCountByContactId(
      contactIds,
    )
    for (let message of messages) {
      if (message.contactId) {
        message['scheduledMessageCount'] = scheduledMessages[message.contactId]
      }
    }
    metaDto.count = messages.length
    metaDto.page = paginationAndUnreadDto.page
    metaDto.limit = paginationAndUnreadDto.limit
    metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
    return new PaginatedResponseDto(messages, metaDto)
  }

  async findMessagesByContactId(
    contactId: number,
    paginationDto: PaginationDto,
  ) {
    await this.markMessagesAsReadByContactId(contactId)
    const { limit } = paginationDto
    const messages = await this.findByContactId(contactId, paginationDto)
    const metaDto = new MetaDto()
    metaDto.totalCount = await this.findMessagesCountByContactId(
      contactId,
      paginationDto.search,
    )
    metaDto.count = messages.length
    metaDto.page = paginationDto.page
    metaDto.limit = paginationDto.limit
    metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
    return new PaginatedResponseDto(messages, metaDto)
  }

  async sendAndSaveSenderMessage(
    userDid: Dids,
    contact: Contacts,
    createMessageDto: CreateMessageDto,
  ) {
    // if (contact.isBlocked) {
    //   throw new BadRequestException('Contact is blocked, message is not sent')
    // }
    this.logger.log('sendAndSaveSenderMessage')
    const subscribedCompany =
      await this.stripeSubscriptionService.returnSubscribedCompany(
        userDid.companyId,
      )
    if (!subscribedCompany) {
      const errMessage =
        CONSTANTS.ERROR_SENDING_MESSAGE + ' Subscription is not Active'
      this.logger.error(errMessage)
      throw new BadRequestException(errMessage)
    }
    const isTextifyUser = await this.isTextifyUser(contact.phoneNumber)
    // Don't send VOIP SMS to textify users
    if (!isTextifyUser) {
      this.logger.log('Sending Message via Carrier')
      const createVoipDto = new CreateVoipDto()
      createVoipDto.sender = userDid.did
      createVoipDto.recipient = contact.phoneNumber
      createVoipDto.message = createMessageDto.content
      const { fileLocations } = createMessageDto
      let sendMsg: any
      let response: any
      if (fileLocations) {
        // createVoipDto.fileLocations = createMessageDto.fileLocations
        sendMsg = await this._sendMMS(createVoipDto, fileLocations)
        response = sendMsg?.SendMMSResult
      } else {
        sendMsg = await this.voipService.sendSMS(createVoipDto)
        response = sendMsg?.SendSMSResult
      }
      if (response) {
        this.logger.log('Response message: ' + response.responseMessage)
        if (response.responseCode !== 100) {
          throw new BadRequestException(CONSTANTS.ERROR_SENDING_MESSAGE)
        }
      } else {
        this.logger.error(CONSTANTS.ERROR_SENDING_MESSAGE + ' No Response from VOIP')
        throw new BadRequestException(CONSTANTS.ERROR_SENDING_MESSAGE)
      }
      // Send response to web socket connected clients
      const webSocketMessageDto = new WebSocketMessageDto()
      webSocketMessageDto.contactId = contact.id
      webSocketMessageDto.senderDid = userDid.id
      this.webSocketsService.notifyMessage(webSocketMessageDto)
    }
    createMessageDto.userId = contact.userId
    createMessageDto.companyId = contact.companyId
    createMessageDto.contactId = contact.id
    createMessageDto.didId = userDid.id
    createMessageDto.units = await this.calculateUnits(createMessageDto)
    createMessageDto.readAt = new Date()
    const message = await this.saveMessage(createMessageDto)
    this.stripeSubscriptionService.checkIfMessageLimitExceeded(
      subscribedCompany,
      message,
    )
    return message
  }

  async saveMessage(createMessageDto: CreateMessageDto) {
    this.logger.log('saveMessage')
    // Extract the fileLocations property if it exists
    const fileLocations = createMessageDto?.fileLocations
    if (fileLocations) {
      delete createMessageDto.fileLocations
    }

    const message: any = await this.prismaService.messages.create({
      data: {
        ...createMessageDto,
      },
    })
    if (fileLocations?.length) {
      for (const file of fileLocations) {
        const extractedPath = await this.extractS3PathFromUrl(file)
        await this.prismaService.attachments.create({
          data: {
            s3ObjectKey: extractedPath,
            messageId: message.id,
          },
        })
      }
      message.fileLocations = fileLocations
      createMessageDto.fileLocations = fileLocations
    }
    return message
  }

  isTestUser(userId: number) {
    const testUsers = process.env.TEST_USERS
    if (testUsers && testUsers.includes(userId.toString())) {
      return true
    }
    return false
  }

  public async removeMessagesByContactId(contactId: number) {
    const messages = await this.prismaService.messages.deleteMany({
      where: {
        contactId,
      },
    })
    if (messages) {
      return {
        message: 'Conversation deleted successfully!',
      }
    }
  }

  async searchMessages(
    didId: number,
    paginationDto: PaginationAndUnreadDto,
    unread: boolean = false,
  ) {
    const { page, limit, search } = paginationDto
    const skip = (page - 1) * limit

    let contactsConditions = this._getContactsSearchQuery(search)
    const messages = await this.prismaService.messages.findMany({
      skip,
      take: limit,
      where: {
        didId,
        groupId: null,
        readAt: unread ? null : undefined,
        OR: [
          {
            content: {
              contains: search,
            },
          },
          {
            contacts: {
              OR: [
                ...contactsConditions,
                {
                  phoneNumber: {
                    contains: search,
                  },
                },
                {
                  companyName: {
                    contains: search,
                  },
                },
              ],
            },
          },
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        contacts: true,
      },
    })

    // Fetch count for unread messages
    for (let message of messages) {
      message['unreadCount'] = await this.prismaService.messages.count({
        where: {
          didId: message.didId,
          contactId: message.contactId,
          readAt: null,
          groupId: null,
        },
      })
    }
    return messages
  }

  async searchMessagesCount(
    didId: number,
    search: string,
    unread: boolean = false,
  ) {
    let contactsConditions = this._getContactsSearchQuery(search)
    return await this.prismaService.messages.count({
      where: {
        didId,
        groupId: null,
        readAt: unread ? null : undefined,
        OR: [
          {
            content: {
              contains: search,
            },
          },
          {
            contacts: {
              OR: [
                ...contactsConditions,
                {
                  phoneNumber: {
                    contains: search,
                  },
                },
                {
                  companyName: {
                    contains: search,
                  },
                },
              ],
            },
          },
        ],
      },
    })
  }

  async fetchLatestMessagesByContact(
    didId: number,
    paginationDto: PaginationAndUnreadDto,
    unread: boolean = false,
  ) {
    const { page, limit } = paginationDto
    const skip = (page - 1) * limit
    const messages = await this.prismaService.messages.findMany({
      skip,
      take: limit,
      where: {
        didId,
        groupId: null,
        readAt: unread ? null : undefined,
      },
      orderBy: {
        createdAt: 'desc',
      },
      distinct: ['contactId'],
      include: {
        contacts: true,
      },
    })
    // Fetch count for unread messages
    for (let message of messages) {
      message['unreadCount'] = await this.prismaService.messages.count({
        where: {
          didId: message.didId,
          contactId: message.contactId,
          readAt: null,
        },
      })
    }
    return messages
  }

  async fetchLatestMessagesCountByContact(
    didId: number,
    unread: boolean = false,
  ) {
    const count = await this.prismaService.messages.groupBy({
      where: {
        didId,
        groupId: null,
        readAt: unread ? null : undefined,
        deletedAt: null,
      },
      by: ['contactId'],
    })
    return count.length
  }

  async findMessagesCountByContactId(contactId: number, search: string) {
    let whereObj: any = {
      contactId: {
        in: [contactId],
      },
      groupId: null,
    }
    if (search) {
      whereObj = {
        contactId: {
          in: [contactId],
        },
        groupId: null,
        OR: [
          {
            content: {
              contains: search,
            },
          },
        ],
      }
    }
    const count = await this.prismaService.messages.count({
      where: whereObj,
    })
    return count
  }

  async findByContactId(contactId: number, paginationDto: PaginationDto) {
    const { page, limit, search } = paginationDto
    const skip = (page - 1) * limit
    let whereObj: any = {
      contactId: {
        in: [contactId],
      },
      groupId: null,
    }
    if (search) {
      whereObj = {
        contactId: {
          in: [contactId],
        },
        groupId: null,
        OR: [
          {
            content: {
              contains: search,
            },
          },
        ],
      }
    }

    const messages = await this.prismaService.messages.findMany({
      skip,
      take: limit,
      where: whereObj,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        Attachments: {
          select: {
            s3ObjectKey: true,
          },
        },
        users: {
          select: {
            username: true,
          },
        },
      },
    })
    await messages.forEach(message => {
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
    })
    return messages
  }

  public async calculateUnits(
    createMessageDto: CreateMessageDto,
  ): Promise<number> {
    const { fileLocations, content } = createMessageDto
    let fileCount = 0
    if (fileLocations) {
      fileCount = fileLocations.length
    }
    const contentLength = content.length
    const units =
      fileCount * CONSTANTS.UNIT_PER_ATTACHMENT +
      Math.ceil(contentLength / CONSTANTS.CHARACTERS_PER_UNIT)
    return units
  }

  public async isAutoRespondMessageSentForContact(
    contactId: number,
  ): Promise<boolean> {
    const today = new Date() // Get current date
    let isAutoRespondMessageSentForContact = false
    const messages = await this.prismaService.messages.findFirst({
      where: {
        contactId,
        autoresponded: true,
        createdAt: {
          gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()), // Greater than or equal to the start of the current date
          lt: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate() + 1,
          ), // Less than the start of the next date (i.e., tomorrow)
        },
      },
    })
    if (messages) {
      isAutoRespondMessageSentForContact = true
    }
    return isAutoRespondMessageSentForContact
  }

  private async _sendVoipMessage(
    senderDid: string,
    recipientNumber: string,
    createMessageDto: CreateMessageDto,
  ) {
    this.logger.log('sendVoipMessage')
    const { content, fileLocations } = createMessageDto
    const createVoipDto = new CreateVoipDto()
    createVoipDto.sender = senderDid
    createVoipDto.recipient = recipientNumber
    createVoipDto.message = content
    let sendMsg: any
    let response: any
    if (fileLocations) {
      // createVoipDto.fileLocations = createMessageDto.fileLocations
      sendMsg = await this._sendMMS(createVoipDto, fileLocations)
      response = sendMsg?.SendMMSResult
    } else {
      sendMsg = await this.voipService.sendSMS(createVoipDto)
      response = sendMsg?.SendSMSResult
    }
    if (response) {
      this.logger.log('Response message: ' + response.responseMessage)
      if (response.responseCode !== 100) {
        return new BadRequestException(CONSTANTS.ERROR_SENDING_MESSAGE)
      }
    } else {
      this.logger.log(CONSTANTS.ERROR_SENDING_MESSAGE)
      return new BadRequestException(CONSTANTS.ERROR_SENDING_MESSAGE)
    }
    return createVoipDto
  }

  async sendGroupMessage(
    senderDid: string,
    recipientNumber: string[],
    createMessageDto: CreateMessageDto,
  ) {
    const errorSendingMessageTo = []
    for (let number of recipientNumber) {
      const isTextifyUser = await this.isTextifyUser(number)
      // Don't send VOIP SMS to textify users
      if (!isTextifyUser) {
        const message: any = await this._sendVoipMessage(
          senderDid,
          number,
          createMessageDto,
        )
        if (message?.status) {
          errorSendingMessageTo.push(number)
        }
      }
    }
    let errorSendingToSomeContacts = false
    if (errorSendingMessageTo && errorSendingMessageTo.length > 0) {
      if (errorSendingMessageTo.length === recipientNumber.length) {
        throw new BadRequestException(
          'Error sending message to any of the group contacts',
        )
      } else {
        errorSendingToSomeContacts = true
      }
    }
    const savedMessage = await this.saveMessage(createMessageDto)
    if (errorSendingToSomeContacts) {
      savedMessage['message'] =
        'Message successfully sent to all except: ' + errorSendingMessageTo
    }
    return savedMessage
  }

  async isTextifyUser(did: string) {
    return await this.prismaService.dids.findFirst({
      where: {
        did,
      },
    })
  }

  async getGroupMessagesById(groupId: number, paginationDto: PaginationDto) {
    const { page, limit } = paginationDto
    const skip = (page - 1) * limit
    return await this.prismaService.messages.findMany({
      skip,
      take: limit,
      where: {
        groupId,
      },
      include: {
        did: true,
        Attachments: {
          select: {
            s3ObjectKey: true,
          },
        },
        users: {
          select: {
            username: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })
  }

  async getGroupMessagesCountById(groupId: number) {
    return await this.prismaService.messages.count({
      where: {
        groupId,
      },
    })
  }

  public async removeMessagesByContactIds(
    user: Users,
    contacts: Contacts[],
    backup: string,
  ) {
    let contactIds = []
    let attachmentObject = []
    for (let contact of contacts) {
      if (backup && backup === 'true') {
        const content = await this.createCsvOfConversationHistory(contact)
        const attachment = new AttachmentObjectDto(
          contact.phoneNumber + '_conversation_backup',
          content,
        )
        attachmentObject.push(attachment)
        //await this.sendConversationsInEmail(user, [attachment])
      }
      contactIds.push(contact.id)
    }

    if (attachmentObject.length > 0) {
      await this.sendConversationsInEmail(user, attachmentObject)
    }

    const messages = await this.prismaService.messages.findMany({
      where: {
        contactId: {
          in: contactIds,
        },
      },
      select: {
        id: true,
      },
    })

    const messageIds = messages.map(message => message.id)

    await this.prismaService.attachments.deleteMany({
      where: {
        messageId: {
          in: messageIds,
        },
      },
    })

    await this.prismaService.messages.deleteMany({
      where: {
        contactId: {
          in: contactIds,
        },
      },
    })
    return {
      message: 'Conversation(s) deleted successfully!',
    }
  }

  public async findAllMessagesByContactIds(
    contactIds: number[],
    startDate?: string,
    endDate?: string,
  ) {
    let query = `SELECT d.did as 'DID', co.name as 'Company Name',
    CONCAT(u.username) as 'User Name', u.phoneNumber as 'User Phone',
    CONCAT(c.firstName, ' ', c.lastName) as 'Contact Name', c.phoneNumber as 'Contact Phone',
    m.createdAt as "Date (UTC)", DATE_FORMAT(CONVERT_TZ(m.createdAt, 'UTC', 'America/Toronto'), '%Y-%m-%d %h:%i:%s %p') as "Date (EST)", m.content, m.units,
    (CASE WHEN m.userId IS NULL THEN 'INBOUND' ELSE 'OUTBOUND' END) as status
    FROM messages m
    LEFT JOIN contacts c on m.contactId = c.id
    LEFT JOIN dids d on m.didId = d.id
    LEFT JOIN companies co on m.companyId = co.id
    LEFT JOIN users u on m.userId = u.id
    WHERE c.id IN (${contactIds.join(',')}) `
    if (startDate && endDate) {
      query =
        query +
        `AND DATE_FORMAT(CONVERT_TZ(m.createdAt, 'UTC', 'America/Toronto'), '%Y-%m-%d') BETWEEN '${startDate}' AND '${endDate}' `
    }
    query = query + `order by m.createdAt`
    const messages = await this.prismaService.$queryRaw(Prisma.raw(query))
    return messages
  }

  async sendConversationsInEmail(
    user: Users,
    attachmentObject: AttachmentObjectDto[],
  ) {
    try {
      await this.emailService.sendMail(
        user.email,
        'Conversation backup',
        { username: user.name || user.username },
        'conversation-backup',
        attachmentObject,
      )
    } catch (err) {
      throw new BadRequestException(`Error sending email to: ${user.email}`)
    }
  }

  private async _combineAttachments(attachmentObject: AttachmentObjectDto[]) {
    let attachment = []
    for (let obj of attachmentObject) {
      attachment.push(obj)
    }
    return attachment
  }

  public async deleteGroupMessagesById(groupId: number) {
    return await this.prismaService.messages.deleteMany({
      where: {
        groupId,
      },
    })
  }

  async extractS3PathFromUrl(url: string): Promise<string> {
    const startIndex = url.indexOf('/files')
    if (startIndex !== -1) {
      return url.substring(startIndex)
    } else {
      return ''
    }
  }

  public async markMessagesAsReadByContactId(contactId: number) {
    return await this.prismaService.messages.updateMany({
      where: {
        contactId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    })
  }

  public async markMessagesAsReadByGroupId(groupId: number) {
    return await this.prismaService.messages.updateMany({
      where: {
        groupId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    })
  }

  async fetchTotalUnreadMessagesByDidAndGroupId(
    didId: number,
    groupId: number[] = null,
  ) {
    return await this.prismaService.messages.count({
      where: {
        didId,
        groupId: groupId
          ? {
              in: groupId,
            }
          : null,
        readAt: null,
      },
    })
  }

  public async createCsvOfConversationHistory(
    contact: Contacts,
    startDate?: string,
    endDate?: string,
  ) {
    const backupMessages: any = await this.findAllMessagesByContactIds(
      [contact.id],
      startDate,
      endDate,
    )
    let content = null
    if (backupMessages.length > 0) {
      content = await json2csv.parse(backupMessages)
    } else {
      content =
        `No conversation history found against the requested contact: ` +
        contact.phoneNumber
    }
    return content
  }

  private async _sendMMS(
    createVoipDto: CreateVoipDto,
    fileLocations: string[],
  ) {
    try {
      const MMSFile = []
      for (let file of fileLocations) {
        const fileObj = await this._getFileBase64(file)
        MMSFile.push(fileObj)
      }
      const mmsArray = {
        MMSFile,
      }
      createVoipDto.files = mmsArray
    } catch (e) {
      this.logger.error(e.message)
      throw e
    }

    return await this.voipService.sendMMS(createVoipDto)
  }

  private async _getFileBase64(file) {
    try {
      const path = await this.extractS3PathFromUrl(file)
      const s3 = new AWS.S3({
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      })

      const s3Params = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: path.replace('/', ''),
      }

      const fileData = await s3.getObject(s3Params).promise()
      const fileContent = fileData.Body.toString('base64')
      const fileName =
        new Date().getTime() + '.' + (await this.getFileExtension(path))
      return {
        FileContent: fileContent,
        FileName: fileName,
      }
    } catch (e) {
      throw e
    }
  }

  async getFileExtension(fileName: string): Promise<string> {
    // Split the fileName by dot (.)
    const parts = fileName.split('.')

    // If there's more than one part (i.e., the filename has an extension)
    if (parts.length > 1) {
      // Return the last part which represents the extension
      return parts[parts.length - 1]
    } else {
      // If no extension found, return an empty string or handle as appropriate
      return ''
    }
  }

  public async findScheduledMessagesCountByContactId(
    contactIds: number[],
  ): Promise<any> {
    const now = new Date()
    const scheduledMessages =
      await this.prismaService.scheduledMessages.groupBy({
        by: ['contactId'],
        _count: {
          _all: true,
        },
        where: {
          contactId: {
            in: contactIds,
          },
          scheduledTime: {
            gte: now,
          },
          deletedAt: null,
        },
      })

    // Reduce the results to create a key-value pair object
    const result = scheduledMessages.reduce((acc, item) => {
      acc[item.contactId] = item._count._all
      return acc
    }, {})

    return result
  }

  private _getContactsSearchQuery(search: string) {
    let contactsConditions = []
    const searchTerms = search.split(' ')

    if (searchTerms.length > 1) {
      // If the search has multiple terms, build conditions for first and last name combinations
      contactsConditions = searchTerms.map(term => ({
        OR: [
          { firstName: { contains: term } },
          { lastName: { contains: term } },
        ],
      }))
    } else {
      // If the search has a single term, search in both firstName and lastName
      contactsConditions = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
      ]
    }
    return contactsConditions
  }
}
