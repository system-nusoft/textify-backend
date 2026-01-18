import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common'
import { CreateContactDto } from './dto/create-contact.dto'
import { UpdateContactDto } from './dto/update-contact.dto'
import { ContactsRepository } from './repositories/contacts.repository'
import { MetaDto, PaginatedResponseDto, PaginationDto } from '../common/dtos'
import { PrismaService } from '../prisma/prisma.service'
import { Prisma, Users } from '@prisma/client'
import {
  BulkMessageDto,
  CreateMessageDto,
  DidIdDto,
  MessagesService,
} from '../messages'
import { UsersDidsService } from '../users-dids/users-dids.service'
import { WebSocketMessageDto, WebSocketsService } from '../websockets'
import { ReceiveSmsDto } from '../voip'
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter'
import {
  SendDeviceNotificationEvent,
  SaveRecipientMessageEvent,
} from '../notification/events'
import { SettingsService } from '../settings/settings.service'
import { NotesService } from 'src/notes/notes.service'
import {
  BulkScheduledMessagesDto,
  CreateScheduledMessageDto,
  ScheduledMessagesService,
} from 'src/scheduled-messages'
import { CreateNoteDto } from 'src/notes/dto/create-note.dto'
import { AutoResponderService } from 'src/auto-responder/auto-responder.service'
import * as csvParser from 'csv-parser'
import * as fs from 'fs'
import { validate } from 'class-validator'
import * as AWS from 'aws-sdk'
import { FileData } from '../contacts/models/file-data.model'
import { EventsService } from '../events/events.service'
import { CreateEventDto } from '../events/dto/create-event.dto'
import { EmailService } from '../notification/email.service'
import { Response } from 'express'
import { fromBuffer } from 'file-type'
import { CONSTANTS } from '../app.constants'

@Injectable()
export class ContactsService {
  private logger = new Logger(ContactsService.name)
  constructor(
    private readonly repository: ContactsRepository,
    private prismaService: PrismaService,
    private messagesService: MessagesService,
    private userDidsService: UsersDidsService,
    private settingsService: SettingsService,
    private webSocketsService: WebSocketsService,
    private readonly eventEmitter: EventEmitter2,
    private readonly notesService: NotesService,
    private readonly scheduledMessagesService: ScheduledMessagesService,
    private readonly autoResponderService: AutoResponderService,
    private readonly eventsService: EventsService,
    private readonly emailService: EmailService,
  ) {
    prismaService.$on<any>('query', (event: Prisma.QueryEvent) => {
      console.log('Query: ' + event.query)
      console.log('Params:' + event.params)
      console.log('Duration: ' + event.duration + 'ms')
    })
  }

  // public async create(createContactDto: CreateContactDto) {
  //   return await this.repository.create(createContactDto)
  // }

  public findAll() {
    return this.repository.findAll()
  }

  public async findOne(id: number) {
    const contact = await this.repository.findOne(id)
    if (!contact) {
      throw new NotFoundException('Contact not found')
    }
    return contact
  }

  public async findByUser(userId: number) {
    return await this.repository.findByUser(userId)
  }

  public async updateContact(
    contactId: number,
    updateContactDto: UpdateContactDto,
  ) {
    return await this.repository.update(contactId, updateContactDto)
  }

  public async deleteContact(user: Users, id: number, backup: string) {
    // Checking if contact belongs to the users Did, if not then throw 404
    await this.findContactByUsersDid(user.id, +id)
    await this.deleteDataOfContacts(user, [id], backup)
    const contact = await this.repository.remove(id)
    if (contact) {
      return {
        message: 'Contact deleted successfully!',
      }
    }
  }

  // public async findAllContactsByUserAndDidId(
  //   userId: number,
  //   didId: number,
  //   paginationDto: PaginationDto,
  // ) {
  //   const { limit } = paginationDto
  //   const contacts = await this.repository.findAllContactsByUserAndDidId(
  //     userId,
  //     didId,
  //     paginationDto,
  //   )
  //   const metaDto = new MetaDto()
  //   metaDto.totalCount = await this.repository.findContactsCountByUserAndDidId(
  //     userId,
  //     didId,
  //     paginationDto.search,
  //   )
  //   metaDto.count = contacts.length
  //   metaDto.page = paginationDto.page
  //   metaDto.limit = paginationDto.limit
  //   metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
  //   return new PaginatedResponseDto(contacts, metaDto)
  // }

  public async findAllContactsByDidId(
    didId: number,
    paginationDto: PaginationDto,
  ) {
    const { limit } = paginationDto
    const contacts = await this.repository.findAllContactsByDidId(
      didId,
      paginationDto,
    )
    const metaDto = new MetaDto()
    metaDto.totalCount = await this.repository.findContactsCountByDidId(
      didId,
      paginationDto.search,
    )
    const contactIds = contacts
      .filter(contact => contact.id !== null)
      .map(contact => contact.id)
    const scheduledMessages =
      await this.messagesService.findScheduledMessagesCountByContactId(
        contactIds,
      )
    for (let contact of contacts) {
      if (contact.id) {
        contact['scheduledMessageCount'] = scheduledMessages[contact.id]
      }
    }
    metaDto.count = contacts.length
    metaDto.page = paginationDto.page
    metaDto.limit = paginationDto.limit
    metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
    return new PaginatedResponseDto(contacts, metaDto)
  }

  // public async findContactByUserId(userId: number, contactId: number) {
  //   const contact = await this.repository.findContactByUserId(userId, contactId)
  //   if (!contact) {
  //     throw new NotFoundException('Contact not found')
  //   }
  //   return contact
  // }

  public async findContactByUsersDid(userId: number, contactId: number) {
    const dids = await this.userDidsService.findDidIdsByUserId(userId)
    const contact = await this.repository.findContactByUsersDids(
      dids,
      contactId,
    )
    if (!contact) {
      throw new NotFoundException('Contact not found')
    }
    return contact
  }

  public async checkContactsByUserIdDids(userId: number, contactIds: number[]) {
    const dids = await this.userDidsService.findDidIdsByUserId(userId)
    const contacts = await this.repository.getContactsByUsersDids(
      dids,
      contactIds,
    )
    if (contacts.length !== contactIds.length) {
      throw new NotFoundException('Contacts not found')
    }
    return contacts
  }

  // public async checkContactsByUserId(userId: number, contactIds: number[]) {
  //   const contacts = await this.repository.getContactsByUserId(
  //     userId,
  //     contactIds,
  //   )
  //   if (contacts.length !== contactIds.length) {
  //     throw new NotFoundException('Contacts not found')
  //   }
  //   return contacts
  // }

  // public async createContactByUserAndDidId(
  //   user: Users,
  //   didId: number,
  //   createContactDto: CreateContactDto,
  // ) {
  //   const { phoneNumber } = createContactDto
  //   const contact = await this.repository.findContactByUserIdAndDidId(
  //     user.id,
  //     didId,
  //     phoneNumber,
  //   )
  //   if (contact) {
  //     throw new BadRequestException(
  //       'Contact already exist with this phoneNumber: ' + phoneNumber,
  //     )
  //   }
  //   return await this.repository.create(
  //     user.id,
  //     user.companyId,
  //     didId,
  //     createContactDto,
  //   )
  // }

  public async createContactByUserAndDidId(
    user: Users,
    didId: number,
    createContactDto: CreateContactDto,
  ) {
    const { phoneNumber } = createContactDto
    const contact = await this.repository.findContactByDidId(didId, phoneNumber)
    if (contact) {
      throw new BadRequestException(
        'Contact already exist with this phoneNumber: ' + phoneNumber,
      )
    }
    return await this.repository.create(
      user.id,
      user.companyId,
      didId,
      createContactDto,
    )
  }

  public async findMessagesByContactId(
    contactId: number,
    paginationDto: PaginationDto,
  ) {
    return await this.messagesService.findMessagesByContactId(
      contactId,
      paginationDto,
    )
  }

  public async sendMessage(
    userId: number,
    contactId: number,
    didIdDto: DidIdDto,
    createMessageDto: CreateMessageDto,
  ) {
    try {
      this.logger.log('sendMessage')
      const { didId } = didIdDto
      // Checking if contact belongs to the user's Did, if not then throw 404
      const senderContact = await this.findContactByUsersDid(userId, contactId)
      // Checking if didId belongs to the user, if not then throw 404
      const senderDid = await this.userDidsService.findByUserAndDidId(
        userId,
        +didId,
      )
      // A quick hack to pass senderId in the following method
      senderContact.userId = userId
      // Send and save sender's message
      const senderMessage = await this.messagesService.sendAndSaveSenderMessage(
        senderDid,
        senderContact,
        createMessageDto,
      )
      if (senderMessage) {
        // On successful sending/saving sender message, save recipient message as well
        await this._saveRecipientMessageInternal(
          senderDid.did, // sender's phone number
          senderContact.phoneNumber, // recipient's phone number
          createMessageDto,
          senderDid.id,
        )
      }

      this.logger.log('sendMessage - return')
      return senderMessage
    } catch (error) {
      this.logger.error(`Failed to send Message`, error?.message)
      return {
        error,
      }
    }
  }

  private async _saveRecipientMessageInternal(
    senderPhoneNumber: string,
    senderContactDidNumber: string,
    createMessageDto: CreateMessageDto,
    senderDid: number = null,
    autoRespondedMessage: boolean = false,
  ) {
    const isTextifyUser = await this.messagesService.isTextifyUser(
      senderContactDidNumber,
    )

    // Proceed if textify user otherwise return from here
    if (!isTextifyUser) {
      return
    }

    // Fetch DID against sender's contact
    const receiverUserDid: any = await this.userDidsService.findUserByDidNumber(
      senderContactDidNumber,
    )
    if (receiverUserDid && receiverUserDid.length > 0) {
      const { userId, companyId, didId } = receiverUserDid[0]
      // Check if receiver has added sender as a contact
      let contact = await this.findContactByUserIdAndDidId(
        userId,
        didId,
        senderPhoneNumber,
      )
      // Save contact first if it doesn't exist on recipient side
      if (!contact) {
        const createContactDto = new CreateContactDto()
        createContactDto.phoneNumber = senderPhoneNumber
        contact = await this.createContact(
          userId,
          companyId,
          didId,
          createContactDto,
        )
      }
      // If sender is blocked, then don't receive message
      if (!contact.isBlocked) {
        // Save message against the receiver as well
        const receiverMessageDto = new CreateMessageDto()
        receiverMessageDto.companyId = contact.companyId
        receiverMessageDto.contactId = contact.id
        receiverMessageDto.didId = didId
        receiverMessageDto.content = createMessageDto.content
        receiverMessageDto.units = createMessageDto.units
        receiverMessageDto.fileLocations = createMessageDto.fileLocations
        await this.messagesService.saveMessage(receiverMessageDto)

        if (!autoRespondedMessage) {
          await this.autoResponderService.sendAutoResponse(
            didId,
            contact.id,
            createMessageDto.content,
          )
        }

        // Send notification to each user associated with the same DID
        for (let receiver of receiverUserDid) {
          // Send response to web socket connected clients
          const webSocketMessageDto = new WebSocketMessageDto()
          webSocketMessageDto.userId = receiver.userId
          webSocketMessageDto.didId = receiver.didId
          webSocketMessageDto.contactId = contact.id
          webSocketMessageDto.senderDid = senderDid
          this.webSocketsService.notifyMessage(webSocketMessageDto)
          // Send push notification
          this._sendPushNotification(
            receiver,
            contact,
            createMessageDto.content,
          )
          // Send email notification
          this.sendNewMessageEmail(
            receiver.userId,
            contact,
            senderContactDidNumber,
            createMessageDto.content,
          )
        }
      }
    }
  }

  public async sendBulkMessage(
    user: Users,
    didIdDto: DidIdDto,
    bulkMessageDto: BulkMessageDto,
  ) {
    const { didId } = didIdDto
    const { id: userId, companyId } = user
    const { phoneNumber } = bulkMessageDto
    const contactIds = []
    const contactsKeyValue: Record<string, any> = {}
    const errorSendingMessageTo = []
    try {
      for (let number of phoneNumber) {
        // Check if the value starts with "+1" or "1" (US country code)
        if (number.startsWith('1')) {
          // Add "+" to the beginning of the phone number
          number = '+' + number
        } else if (!number.startsWith('+1')) {
          // Add "+1" to the beginning of the phone number
          number = '+1' + number
        }

        // Checking if didId belongs to the user, if not then throw 404
        await this.userDidsService.findByUserAndDidId(user.id, +didId)
        // Check if the user trying to send message has the contact created
        let contact = await this.repository.findContactByDidId(+didId, number)
        // Create the contact first if it doesn't exist
        if (!contact) {
          const createContactDto = new CreateContactDto()
          createContactDto.phoneNumber = number
          contact = await this.repository.create(
            userId,
            companyId,
            +didId,
            createContactDto,
          )
        }
        contactIds.push(contact.id)
        contactsKeyValue[contact.id] = number
      }

      if (contactIds && contactIds.length > 0) {
        delete bulkMessageDto.phoneNumber
        // Send messages to the relevant contactIds
        for (const contactId of contactIds) {
          this.logger.log('sendBulkMessage, contactId: ' + contactId)
          const sentMessage = await this.sendMessage(
            userId,
            contactId,
            didIdDto,
            bulkMessageDto,
          )
          if (!sentMessage || sentMessage?.error) {
            errorSendingMessageTo.push(contactsKeyValue[contactId])
          }
        }
      }
      if (errorSendingMessageTo.length > 0) {
        throw new BadRequestException(CONSTANTS.ERROR_SENDING_MESSAGE)
      }
      return {
        message: 'Message sent to all contacts',
      }
    } catch (err) {
      let errorMessage = 'Error sending message to bulk contacts'
      this.logger.log(errorMessage + err)
      if (errorSendingMessageTo.length > 0) {
        errorMessage = 'Error sending message to: ' + errorSendingMessageTo
      }
      throw new BadRequestException(errorMessage)
    }
  }

  public async saveVoipRecipientMessage(
    sender: string,
    receiver: string,
    receiveSmsDto: ReceiveSmsDto,
  ) {
    // Fetch DID against receiver's number
    const receiverUserDid: any = await this.userDidsService.findUserByDidNumber(
      receiver,
    )
    this.logger.log('saveVoipRecipientMessage')
    if (receiverUserDid && receiverUserDid.length > 0) {
      const { userId, companyId, didId } = receiverUserDid[0]
      // Check if receiver has added sender as a contact
      let contact = await this.repository.findContactByDidId(didId, sender)
      // Save contact first if it doesn't exist on recipient side
      if (!contact) {
        this.logger.log('saveVoipRecipientMessage - create contact')
        const createContactDto = new CreateContactDto()
        createContactDto.phoneNumber = sender
        contact = await this.repository.create(
          userId,
          companyId,
          didId,
          createContactDto,
        )
      }

      if (contact.isBlocked) {
        const message = "SMS received!, Contact's incoming messages are blocked"
        this.logger.log(message)
        return {
          message,
        }
      }
      const { text, files } = receiveSmsDto
      // Save mesage against the receiver as well
      const receiverMessageDto = new CreateMessageDto()
      receiverMessageDto.companyId = contact.companyId
      receiverMessageDto.contactId = contact.id
      receiverMessageDto.didId = didId
      receiverMessageDto.content = text
      if (files) {
        const prepareFiles = this._prepareFilesArray(files)
        const fileDataArray: FileData[] = []
        // Process and prepare files
        for (const file of prepareFiles) {
          // const mimeType = mime.lookup(file.buffer)
          const fileType = await fromBuffer(file.buffer)
          // Default to application/octet-stream if type is unknown
          const mimeType = fileType.mime
            ? fileType.mime
            : 'application/octet-stream'
          const fileData = new FileData(
            file.filename,
            file.buffer,
            null,
            mimeType,
          )
          fileDataArray.push(fileData)
        }
        receiverMessageDto.fileLocations = await this.uploadFiles(fileDataArray)
      }
      this.logger.log('saveVoipRecipientMessage - saveMessage')
      await this.messagesService.saveMessage(receiverMessageDto)
      await this.autoResponderService.sendAutoResponse(didId, contact.id, text)

      // Send notification to each user associated with the same DID
      for (let receiver of receiverUserDid) {
        // Send response to web socket connected clients
        const webSocketMessageDto = new WebSocketMessageDto()
        webSocketMessageDto.userId = receiver.userId
        webSocketMessageDto.didId = receiver.didId
        webSocketMessageDto.contactId = contact.id
        this.logger.log('saveVoipRecipientMessage - notifyMessage')
        this.webSocketsService.notifyMessage(webSocketMessageDto)
        // Send push notification
        this._sendPushNotification(receiver, contact, text)
        // Send email notification
        this.sendNewMessageEmail(receiver.userId, contact, receiver.did, text)
      }
    }
    return {
      message: 'SMS received!',
    }
  }

  public async receiveVoipSMS(receiveSmsDto: ReceiveSmsDto) {
    let { to, from, token } = receiveSmsDto
    this.logger.log('receiveVoipSMS')
    this.logger.log(receiveSmsDto)
    if (token !== process.env.VOIP_AUTH_TOKEN) {
      throw new UnauthorizedException("Sorry, you're not authorized!")
    }
    if (!to.startsWith('+')) {
      to = '+' + to
    }
    if (!from.startsWith('+')) {
      from = '+' + from
    }
    return await this.saveVoipRecipientMessage(from, to, receiveSmsDto)
  }

  public async deleteMessage(contactId: number) {
    return await this.messagesService.removeMessagesByContactId(contactId)
  }

  private async _sendPushNotification(receiver, receiverContact, content) {
    const settings = await this.settingsService.findByUser(receiver.id)
    // Send notification only if the receiver has enabled push notifications
    if (settings && settings.pushNotification) {
      const { firstName, lastName, phoneNumber } = receiverContact
      let title = phoneNumber
      if (firstName) {
        title = firstName + ' ' + lastName
      }
      const badgeCount =
        await this.messagesService.fetchTotalUnreadMessagesByDidAndGroupId(
          receiver?.didId,
        )

      const notification: any = {
        title,
        body: content,
        badge: badgeCount?.toString() || '0',
      }

      if (settings.audioNotification) {
        notification.sound = 'default'
      }

      const payload = {
        notification,
        data: {
          userId: receiver?.userId?.toString(),
          didId: receiver?.didId?.toString(),
          contactId: receiverContact?.id?.toString(),
          title,
          audioNotification: settings.audioNotification ? 'true' : 'false',
          vibrateNotification: settings.vibrateNotification ? 'true' : 'false',
        },
      }
      // const options = {
      //   priority: 'high',
      //   payload: {
      //     aps: {
      //       alert: {
      //         title: 'Notification Title',
      //         body: 'This is the message body of the notification.',
      //       },
      //       sound: 'default', // This key specifies the sound to be played.
      //       badge: 4, // This key specifies the badge number to display on the app icon.
      //       'content-available': 1, // This key allows the notification to wake up the app in the background.
      //     },
      //   },
      // }
      this.eventEmitter.emit(
        'notification.send',
        new SendDeviceNotificationEvent(receiver.deviceToken, payload),
      )
    }
  }

  async sendNewMessageEmail(
    userId: number,
    receiverContact,
    receiverNumber: string,
    content: string,
    groupId: number = null,
  ) {
    const settings = await this.settingsService.findByUser(userId)
    const user = await this.userDidsService.findUserByUserId(userId)
    if (user) {
      // Send notification only if the receiver has enabled email notifications
      if (settings && settings.emailNotification) {
        const { firstName, lastName, phoneNumber } = receiverContact
        let sender = phoneNumber
        if (firstName) {
          sender = firstName + ' ' + lastName
        }
        if (user.email) {
          this.emailService.sendMail(
            user.email,
            groupId ? 'New group message received' : 'New message received',
            {
              username: user.name || user.username,
              sendername: sender,
              textifyLink: process.env.WEB_PORTAL,
              receiverNumber,
              content: content.length > 0 ? 'Message: ' + content : '',
            },
            'new-message',
          )
        }
      }
    }
  }

  public async createNotesByContactId(
    contactId: number,
    createNotesDto: CreateNoteDto,
  ) {
    return this.notesService.create(contactId, createNotesDto)
  }

  public async findNotesByContactId(
    contactId: number,
    paginationDto: PaginationDto,
  ) {
    return this.notesService.findByContact(contactId, paginationDto)
  }

  public async createScheduledMessagesByContactId(
    contactId: number,
    createScheduledMessageDto: CreateScheduledMessageDto,
  ) {
    return this.scheduledMessagesService.create(
      contactId,
      createScheduledMessageDto,
    )
  }

  public async createBulkScheduledMessages(
    user: Users,
    didIdDto: DidIdDto,
    bulkScheduledMessagesDto: BulkScheduledMessagesDto,
  ) {
    const { didId } = didIdDto
    const { id: userId, companyId } = user
    const { phoneNumber } = bulkScheduledMessagesDto
    const errorCreatingScheduledMessage = []
    try {
      const bulkContacts = await this.verifyOrCreateBulkContacts(
        user,
        companyId,
        didId,
        phoneNumber,
      )
      const contactIds = await bulkContacts.contactIds
      const contactsKeyValue = await bulkContacts.contactsKeyValue
      if (contactIds && contactIds.length > 0) {
        delete bulkScheduledMessagesDto.phoneNumber
        // Create scheduled messages of the relevant contactIds
        for (const contactId of contactIds) {
          this.logger.log(
            'createBulkScheduledMessages, contactId: ' + contactId,
          )
          const scheduledMessage = await this.scheduledMessagesService.create(
            contactId,
            bulkScheduledMessagesDto,
          )
          if (!scheduledMessage) {
            errorCreatingScheduledMessage.push(contactsKeyValue[contactId])
          }
        }
      }
      if (errorCreatingScheduledMessage.length > 0) {
        const error = 'Error creating scheduled messages'
        throw new BadRequestException(error)
      }
      return {
        message: 'Scheduled messages created for all contacts',
      }
    } catch (err) {
      let errorMessage = 'Error creating scheduled messages of bulk contacts'
      this.logger.log(errorMessage + err)
      if (errorCreatingScheduledMessage.length > 0) {
        errorMessage =
          'Error creating scheduled messages of: ' +
          errorCreatingScheduledMessage
      }
      throw new BadRequestException(errorMessage)
    }
  }

  public async findScheduledMessagesByContactId(
    contactId: number,
    paginationDto: PaginationDto,
  ) {
    return this.scheduledMessagesService.findByContact(contactId, paginationDto)
  }

  public async validateAndUploadMultipleContacts(
    user: Users,
    didId: number,
    file,
  ) {
    const rows = []
    const errors = []
    const requiredHeaders = ['number', 'first_name', 'last_name']
    await new Promise<void>((resolve, reject) => {
      let rowCount = 1 // Variable to track row number
      const rowPromises: Promise<void>[] = [] // Array to hold all row promises

      fs.createReadStream(file.path)
        .pipe(csvParser())
        .on('headers', headers => {
          for (const header of requiredHeaders) {
            if (!headers.includes(header)) {
              reject(
                new BadRequestException(
                  'Missing required columns: ' + requiredHeaders,
                ),
              )
            }
          }
        })
        .on('data', data => {
          // Create a promise for each row processing
          const rowPromise = (async () => {
            // Validate the row
            const rowErrors = await this.validateRow(data)
            if (rowErrors.length > 0) {
              errors.push({ row: rowCount, errors: rowErrors })
            } else {
              const duplicateFound = rows.find(
                row => row.number === data.number,
              )
              if (!duplicateFound) {
                rows.push(data)
              }
            }
            rowCount++
          })()

          rowPromises.push(rowPromise) // Add the promise to the array
        })
        .on('end', async () => {
          try {
            await Promise.all(rowPromises) // Wait for all row promises to complete
            fs.unlinkSync(file.path) // remove the temporary file
            resolve()
          } catch (error) {
            reject(error)
          }
        })
        .on('error', error => {
          reject(error)
        })
    })

    if (rows.length > 0) {
      // Save contacts to DB if no errors
      await this.repository.createMany(rows, user.id, didId, user.companyId)
    }
    // If there are validation errors, throw an exception
    if (errors.length > 0) {
      throw new BadRequestException(errors)
    } else {
      return {
        message: 'Import Successful',
      }
    }
  }

  async validateRow(row: any) {
    const createContactDto = new CreateContactDto()
    createContactDto.firstName = row.first_name
    createContactDto.lastName = row.last_name
    createContactDto.phoneNumber = row.number

    // Asynchronously validate dto using class-validator
    const validationErrors = await validate(createContactDto)

    // Extract validation errors
    return validationErrors.map(error => {
      for (const key in error.constraints) {
        return error.constraints[key]
      }
    })
  }

  public async validateContactsByDidId(didId: number, contactId: number[]) {
    const contacts = await this.repository.getContactsByDidId(didId)
    const allContacts = contacts.map(contact => contact.id)
    const invalid = contactId.filter(id => !allContacts.includes(id))
    if (invalid.length > 0) {
      throw new BadRequestException(
        'Following contact Ids not found against the requested DID: ' + invalid,
      )
    }
  }

  public async validateContactsByDidIdAndPhoneNumber(
    didId: number,
    phoneNumber: string[],
  ) {
    const contacts = await this.repository.getContactsByDidId(didId)
    const allContacts = contacts.map(contact => contact.phoneNumber)
    const invalid = phoneNumber.filter(number => !allContacts.includes(number))
    if (invalid.length > 0) {
      throw new BadRequestException(
        'Following contact phone numbers not found against the requested DID: ' +
          invalid,
      )
    }
  }

  // async findContactByUserIdAndDidId(
  //   userId: any,
  //   didId: any,
  //   senderPhoneNumber: string,
  // ) {
  //   return await this.repository.findContactByUserIdAndDidId(
  //     userId,
  //     didId,
  //     senderPhoneNumber,
  //   )
  // }

  async findContactByUserIdAndDidId(
    userId: any,
    didId: any,
    senderPhoneNumber: string,
  ) {
    // Checking if didId belongs to the user, if not then throw 404
    await this.userDidsService.findByUserAndDidId(userId, didId)
    return await this.repository.findContactByDidId(didId, senderPhoneNumber)
  }

  async createContact(
    userId: any,
    companyId: any,
    didId: any,
    createContactDto: CreateContactDto,
  ) {
    return await this.repository.create(
      userId,
      companyId,
      didId,
      createContactDto,
    )
  }

  // public async sendGroupMessage(
  //   userId: number,
  //   didId: number,
  //   groupId: number,
  //   senderDid: Dids,
  //   recipientNumber: string,
  //   createMessageDto: CreateMessageDto,
  // ) {
  //   try {
  //     this.logger.log('sendMessage')
  //     // Checking if contact belongs to the user, if not then throw 404
  //     const senderContact = await this.findContactByDidIdAndPhoneNumber(
  //       didId,
  //       recipientNumber,
  //     )

  //     // Send and save sender's message
  //     const senderMessage = await this.messagesService.sendAndSaveSenderMessage(
  //       senderDid,
  //       senderContact,
  //       createMessageDto,
  //     )
  //     // if (true || this.messagesService.isTestUser(userId)) {
  //     //   // On successful sending/saving sender message, save recipient message as well
  //     //   if (senderMessage) {
  //     //     await this.saveRecipientMessageInternal(
  //     //       senderDid.did, // sender's phone number
  //     //       senderContact.phoneNumber, // recipient's phone number
  //     //       createMessageDto,
  //     //       groupId
  //     //     )
  //     //   }
  //     // }
  //     this.logger.log('sendMessage - return')
  //     return senderMessage
  //   } catch (error) {
  //     this.logger.error(`Failed to send Message`, error)
  //   }
  // }

  async findContactByDidIdAndPhoneNumber(didId: number, phoneNumber: string[]) {
    return await this.repository.findContactByDidIdAndPhoneNumber(
      didId,
      phoneNumber,
    )
  }

  // public async exportContactsByUserIdAndDidIdForExport(
  //   userId: number,
  //   didId: number,
  // ) {
  //   return await this.repository.fetchContactsByUserIdAndDidIdForExport(
  //     userId,
  //     didId,
  //   )
  // }

  public async exportContactsByDidIdForExport(didId: number) {
    return await this.repository.fetchContactsByDidIdForExport(didId)
  }

  public async deleteMultipleContacts(
    user: Users,
    ids: number[],
    backup: string,
  ) {
    try {
      // Checking if contact belongs to the user's Did, if not then throw 404
      await this.checkContactsByUserIdDids(user.id, ids)
      await this.deleteDataOfContacts(user, ids, backup)
      const contact = await this.repository.removeMultipleContacts(user.id, ids)
      if (contact) {
        return {
          message: 'Contact(s) deleted successfully!',
        }
      }
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async deleteMessagesByContacts(
    user: Users,
    contactIds: number[],
    backup: string,
  ) {
    // Checking if contact belongs to the user's Did, if not then throw 404
    const contacts = await this.checkContactsByUserIdDids(user.id, contactIds)
    if (backup && backup === 'true') {
      if (!user.email) {
        throw new BadRequestException(
          `No email found to send backup, please enter your email from profile and re-try`,
        )
      }
    }
    return await this.messagesService.removeMessagesByContactIds(
      user,
      contacts,
      backup,
    )
  }

  public async uploadFiles(files: FileData[]) {
    const uploadedFiles = []
    for (const file of files) {
      const { originalname } = file
      const fileUploaded = await this.s3_upload(
        file.buffer,
        process.env.AWS_S3_BUCKET_NAME,
        originalname,
        file.mimetype,
      )
      uploadedFiles.push(fileUploaded.Location)
    }
    return uploadedFiles
  }

  async s3_upload(file, bucket, name, mimetype) {
    const s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    })
    const extension = await this.messagesService.getFileExtension(name)
    const params = {
      Bucket: bucket,
      Key: String(`files/${new Date().getTime().toString()}.${extension}`),
      Body: file,
      ACL: 'public-read',
      ContentType: mimetype,
      ContentDisposition: 'inline',
      CreateBucketConfiguration: {
        LocationConstraint: process.env.AWS_REGION,
      },
    }

    try {
      let s3Response = await s3.upload(params).promise()
      return s3Response
    } catch (e) {
      this.logger.error(e.message)
    }
  }

  public async deleteDataOfContacts(
    user: Users,
    ids: number[],
    backup: string,
  ) {
    await this.deleteMessagesByContacts(user, ids, backup)
    await this.notesService.deleteNotesByContactIds(ids)
    await this.scheduledMessagesService.deleteScheduledMessagesByContactIds(ids)
    await this.eventsService.deleteEventsByContactIds(ids)
  }

  public async createEventByContactId(
    contactId: number,
    createEventDto: CreateEventDto,
  ) {
    return this.eventsService.create(contactId, createEventDto)
  }

  public async findEventsByContactId(
    contactId: number,
    paginationDto: PaginationDto,
  ) {
    return this.eventsService.findByContact(contactId, paginationDto)
  }

  public async exportConversationsByContactId(
    res: Response,
    user: Users,
    contactId: number,
    startDate?: string,
    endDate?: string,
  ) {
    // Checking if contact belongs to the user's Did, if not then throw 404
    const contact = await this.findContactByUsersDid(user.id, contactId)
    try {
      let csv = await this.messagesService.createCsvOfConversationHistory(
        contact,
        startDate,
        endDate,
      )
      // csv = csv.replaceAll('"', '')
      const filename =
        contact.phoneNumber + '_conversations_export_' + Date.now()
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

  @OnEvent('save.recipient.message')
  async saveRecipientMessageEvent(event: SaveRecipientMessageEvent) {
    await this._saveRecipientMessageInternal(
      event.senderPhoneNumber,
      event.senderContactDidNumber,
      event.createMessageDto,
      event.senderDid,
      event.autoRespondedMessage,
    )
  }

  private _prepareFilesArray(files: Record<string, string>): any[] {
    return Object.entries(files).map(([filename, body]) => {
      const buffer = Buffer.from(body, 'base64') //.toString('binary')
      return {
        filename,
        buffer,
      }
    })
  }

  public async verifyOrCreateBulkContacts(
    user: Users,
    companyId: number,
    didId: string,
    phoneNumber: string[],
  ): Promise<{ contactIds: any[]; contactsKeyValue: Record<string, any> }> {
    const contactIds = []
    const contactsKeyValue: Record<string, any> = {}
    for (let number of phoneNumber) {
      // Check if the value starts with "+1" or "1" (US country code)
      if (number.startsWith('1')) {
        // Add "+" to the beginning of the phone number
        number = '+' + number
      } else if (!number.startsWith('+1')) {
        // Add "+1" to the beginning of the phone number
        number = '+1' + number
      }
      // Checking if didId belongs to the user, if not then throw 404
      await this.userDidsService.findByUserAndDidId(user.id, +didId)
      // Check if the user trying to send message has the contact created
      let contact = await this.repository.findContactByDidId(+didId, number)
      // Create the contact first if it doesn't exist
      if (!contact) {
        const createContactDto = new CreateContactDto()
        createContactDto.phoneNumber = number
        contact = await this.repository.create(
          user.id,
          companyId,
          +didId,
          createContactDto,
        )
      }
      contactIds.push(contact.id)
      contactsKeyValue[contact.id] = number
    }
    return { contactIds, contactsKeyValue }
  }
}
