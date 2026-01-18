import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common'
import { Events, Frequency } from '@prisma/client'
import { EventsRepository } from './repositories/events.repository'
import { CreateEventDto } from './dto/create-event.dto'
import { UpdateEventDto } from './dto/update-event.dto'
import { PaginationDto, MetaDto, PaginatedResponseDto } from 'src/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import { UsersDidsService } from '../users-dids/users-dids.service'
import { CreateMessageDto, MessagesService } from '../messages'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { SaveRecipientMessageEvent } from '../notification/events'

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name)
  constructor(
    private readonly repository: EventsRepository,
    private messagesService: MessagesService,
    private userDidsService: UsersDidsService,
    private readonly eventEmitter: EventEmitter2
  ) { }

  public async create(contactId: number, createEventDto: CreateEventDto) {
    try {
      if (createEventDto.frequency === Frequency.ANNUALLY && createEventDto?.month === undefined) {
        throw new BadRequestException("Month must be selected for annual frequency")
      }
      return await this.repository.create(contactId, createEventDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async update(id: number, updateEventDto: UpdateEventDto) {
    try {
      return await this.repository.update(id, updateEventDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async remove(id: number) {
    try {
      return await this.repository.remove(id)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async findByContact(contactId: number, paginationDto: PaginationDto) {
    try {
      const { search, limit } = paginationDto
      const metaDto = new MetaDto()
      let events = await this.repository.findByContactId(contactId, paginationDto)
      metaDto.totalCount = await this.repository.findCountByContactId(contactId)
      metaDto.count = events.length
      metaDto.page = paginationDto.page
      metaDto.limit = paginationDto.limit
      metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
      return new PaginatedResponseDto(events, metaDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  // public async findContactByEventIdAndUserId(id: number, userId: number) {
  //   const contact = await this.repository.findContactByEventIdAndUserId(id, userId)
  //   if (!contact) {
  //     throw new NotFoundException('Contact not found')
  //   }
  //   return contact
  // }

  public async findContactByEventIdAndUsersDid(id: number, userId: number) {
    const dids = await this.userDidsService.findDidIdsByUserId(userId)
    const contact = await this.repository.findContactByEventIdAndDidIds(id, dids)
    if (!contact) {
      throw new NotFoundException('Contact not found')
    }
    return contact
  }

  public async deleteEventsByContactIds(contactIds: number[]) {
    try {
      await this.repository.deleteEventsByContactIds(contactIds)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_6AM)
  async refreshStatusOfSentEvents() {
    await this.repository.refreshStatusOfSentEvents()
  }

  // Every 2nd minute
  @Cron('*/2 * * * *')
  async sendEventsMessages() {
    const unsentMessages = await this.repository.getUnsentEvents()
    for (const item of unsentMessages.monthlyEvents) {
      await this.sendAndSaveEventMessage(item)
    }
    for (const item of unsentMessages.annuallyEvents) {
      await this.sendAndSaveEventMessage(item)
    }
  }

  public async sendAndSaveEventMessage(event: Events) {
    try {
      const contactObj = await this.repository.findContactByEvent(event.contactId)
      if (contactObj) {
        const senderDid = await this.userDidsService.findByUserAndDidId(
          contactObj.userId,
          contactObj.didId,
        )
        let createMessageDto = new CreateMessageDto()
        createMessageDto.content = event.content
        createMessageDto.userId = contactObj.userId || null
        createMessageDto.contactId = contactObj.id || null
        createMessageDto.companyId = contactObj.companyId || null
        createMessageDto.didId = contactObj.didId || null
        if (event['fileLocations']) {
          createMessageDto.fileLocations = event['fileLocations']
          delete event['fileLocations']
        }
        const messageSent = await this.messagesService.sendAndSaveSenderMessage(senderDid, contactObj, createMessageDto)
        if (messageSent) {
          this.eventEmitter.emit(
            'save.recipient.message',
            new SaveRecipientMessageEvent(
              senderDid.did,
              contactObj.phoneNumber,
              createMessageDto,
              senderDid.id
            ),
          )
          event.isSent = true
          await this.repository.updateStatus(event.id, event)
        } else {
          event.failedCounts = event.failedCounts + 1
          await this.repository.updateStatus(event.id, event)
        }
      } else {
        this.logger.error(`no contact found for id ${event.contactId}`)
      }
    } catch (error) {
      if (event['fileLocations']) {
        delete event['fileLocations']
      }
      event.failedCounts = event.failedCounts + 1
      await this.repository.updateStatus(event.id, event)
      this.logger.error(
        `Failed to send event Message of id ${event.id}`,
        error,
      )
    }
  }
}