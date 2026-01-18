import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { ScheduledMessagesRepository } from './repositories'
import { CreateScheduledMessageDto, UpdateScheduledMessageDto } from './dto'
import { Cron } from '@nestjs/schedule'
import { MetaDto, PaginatedResponseDto, PaginationDto } from '../common'
import { CreateMessageDto, MessagesService } from '../messages'
import { UsersDidsService } from '../users-dids/users-dids.service'
import { SaveRecipientMessageEvent } from '../notification/events'
import { EventEmitter2 } from '@nestjs/event-emitter'

@Injectable()
export class ScheduledMessagesService {
  private readonly logger = new Logger(ScheduledMessagesService.name)
  constructor(
    private readonly repository: ScheduledMessagesRepository,
    private messagesService: MessagesService,
    private userDidsService: UsersDidsService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  public async create(
    contactId: number,
    createScheduledMessageDto: CreateScheduledMessageDto,
  ) {
    try {
      return await this.repository.create(contactId, createScheduledMessageDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async update(
    id: number,
    updateScheduledMessageDto: UpdateScheduledMessageDto,
  ) {
    try {
      return await this.repository.update(id, updateScheduledMessageDto)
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
      let scheduledMessages = await this.repository.findByContactId(
        contactId,
        paginationDto,
      )
      metaDto.totalCount = await this.repository.findCountByContactId(contactId)
      metaDto.count = scheduledMessages.length
      metaDto.page = paginationDto.page
      metaDto.limit = paginationDto.limit
      metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
      return new PaginatedResponseDto(scheduledMessages, metaDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  // public async findContactByScheduledMessageIdAndUserId(
  //   scheduleMessageId: number,
  //   userId: number,
  // ) {
  //   const contact =
  //     await this.repository.findContactByScheduledMessageIdAndUserId(
  //       scheduleMessageId,
  //       userId,
  //     )
  //   if (!contact) {
  //     throw new NotFoundException('Contact not found')
  //   }
  //   return contact
  // }

  public async findContactByScheduledMessageIdAndUsersDid(scheduleMessageId: number, userId: number) {
    const dids = await this.userDidsService.findDidIdsByUserId(userId)
    const contact = await this.repository.findContactByScheduledMessageIdAndDidIds(scheduleMessageId, dids)
    if (!contact) {
      throw new NotFoundException('Contact not found')
    }
    return contact
  }

  // Every 2nd minute
  @Cron('*/2 * * * *')
  async sendScheduledMessages() {
    const unsentMessages = await this.repository.getUnsentScheduledMessages()
    for (const item of unsentMessages) {
      try {
        const contactObj = await this.repository.findContactByScheduledMessage(
          item.contactId,
        )
        if (contactObj) {
          const senderDid = await this.userDidsService.findByUserAndDidId(
            contactObj.userId,
            contactObj.didId,
          )
          let createMessageDto = new CreateMessageDto()
          createMessageDto.content = item.content
          createMessageDto.userId = contactObj.userId || null
          createMessageDto.contactId = contactObj.id || null
          createMessageDto.companyId = contactObj.companyId || null
          createMessageDto.didId = contactObj.didId || null
          if (item['fileLocations']) {
            createMessageDto.fileLocations = item['fileLocations']
            delete item['fileLocations']
          }
          const senderMessage =
            await this.messagesService.sendAndSaveSenderMessage(
              senderDid,
              contactObj,
              createMessageDto,
            )

          if (senderMessage) {
            this.eventEmitter.emit(
              'save.recipient.message',
              new SaveRecipientMessageEvent(
                senderDid.did,
                contactObj.phoneNumber,
                createMessageDto,
                senderDid.id
              ),
            )
            item.isSent = true
            await this.repository.updateStatus(item.id, item)
          } else {
            item.failedCounts = item.failedCounts + 1
            await this.repository.updateStatus(item.id, item)
          }
        } else {
          this.logger.error(`no contact found for id ${item.contactId}`)
        }
      } catch (error) {
        if (item['fileLocations']) {
          delete item['fileLocations']
        }
        item.failedCounts = item.failedCounts + 1
        await this.repository.updateStatus(item.id, item)
        this.logger.error(
          `Failed to send scheduled Message of id ${item.id}`,
          error,
        )
      }
    }
  }

  public async deleteScheduledMessagesByContactIds(contactIds: number[]) {
    await this.repository.deleteScheduledMessagesByContactIds(contactIds)
  }
}
