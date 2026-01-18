import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import { Holidays, Keywords, WorkingDays } from '@prisma/client'
import { CreateMessageDto, MessagesService } from 'src/messages'
import { UsersDidsService } from 'src/users-dids/users-dids.service'
import {
  CreateWorkingDaysDto,
  UpdateWorkingDaysDto,
  CreateHolidaysDto,
  UpdateHolidaysDto,
  CreateKeywordsDto,
  UpdateKeywordsDto,
  WorkingHoursDto
} from './dto'
import { AutoResponderRepository } from './repositories'
import { SaveRecipientMessageEvent } from '../notification/events'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { SettingsService } from '../settings/settings.service'
import * as moment from 'moment-timezone'

@Injectable()
export class AutoResponderService {
  private readonly logger = new Logger(AutoResponderService.name)
  constructor(
    private readonly repository: AutoResponderRepository,
    private messagesService: MessagesService,
    private userDidsService: UsersDidsService,
    private readonly eventEmitter: EventEmitter2,
    private settingsService: SettingsService
  ) { }

  // Working Days
  public async createWorkingDaysAndHoursByDid(
    didId: number,
    createWorkingDaysDto: CreateWorkingDaysDto,
  ) {
    try {
      const areRequestingHoursNotOverlapping = await this.isNotOverlappingHoursFromRequest(createWorkingDaysDto.workingHours)
      if(!areRequestingHoursNotOverlapping) {
        throw new BadRequestException(`The provided hours are overlapping. Please update accordingly`)
      }
      return await this.repository.createWorkingDaysWithHours(
        didId,
        createWorkingDaysDto
      )
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async updateWorkingDaysByDid(id: number, updateWorkingDaysDto: UpdateWorkingDaysDto) {
    try {
      const areRequestingHoursNotOverlapping = await this.isNotOverlappingHoursFromRequest(updateWorkingDaysDto.workingHours)
      if(!areRequestingHoursNotOverlapping) {
        throw new BadRequestException(`The provided hours are overlapping. Please update accordingly`)
      }
      // const workingDay = await this.repository.findWorkingDaysById(id)
      // if (workingDay) {
      //   for (const workingHours of updateWorkingDaysDto.workingHours) {
      //     const workingHourExists = await this.repository.ifBusinessHoursOverlaps(workingDay.didId, [updateWorkingDaysDto.weekday], workingHours.from, workingHours.to, updateWorkingDaysDto.twentyFourHours)
      //     if (workingHourExists && workingHourExists?.id !== id) {
      //       throw new BadRequestException(`The provided hours overlaps with the existing hours of ${WEEKDAYS[workingHourExists?.weekday].toLowerCase()}. Please update accordingly`)
      //     }
      //   }
      // }
      return await this.repository.updateWorkingDaysWithHours(id, updateWorkingDaysDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async removeWorkingDaysWithHours(id: number) {
    try {
      return await this.repository.removeWorkingDaysWithHours(id)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async findWorkingDaysAndHoursByDid(didId: number): Promise<WorkingDays[]> {
    try {
      return await this.repository.findWorkingDaysWithHoursByDidId(didId)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async isNotOverlappingHoursFromRequest(workingHours: WorkingHoursDto[]): Promise<boolean> {
    // e.g
    // we have
    // [
    //   {
    //     'from': '14:00',
    //     'to': '16:00',
    //   },
    //   {
    //     'from': '14:30',
    //     'to': '16:30'
    //   }
    //   these overlap
    // ]
    for (let i = 0; i < workingHours.length - 1; i++) {
      const { from: currentFrom, to: currentTo } = workingHours[i]
      for (let j = 0; j < workingHours.length; j++) {
        if (i !== j) {
          const { from: compareFrom, to: compareTo } = workingHours[j]
          const [currentFromHours, currentFromMinutes] = currentFrom.split(':').map(Number) // 14, 00
          const [currentToHours, currentToMinutes] = currentTo.split(':').map(Number) // 16, 00
          const [compareFromHours, compareFromMinutes] = compareFrom.split(':').map(Number) // 14, 30
          const [compareToHours, compareToMinutes] = compareTo.split(':').map(Number) // 16, 30

          // Convert times to minutes
          const currentFromTotalMinutes = currentFromHours * 60 + currentFromMinutes
          const currentToTotalMinutes = currentToHours * 60 + currentToMinutes
          const compareFromTotalMinutes = compareFromHours * 60 + compareFromMinutes
          const compareToTotalMinutes = compareToHours * 60 + compareToMinutes
          // Check for overlap
          if (
            (currentFromTotalMinutes >= compareFromTotalMinutes && currentFromTotalMinutes < compareToTotalMinutes) ||
            (currentToTotalMinutes > compareFromTotalMinutes && currentToTotalMinutes <= compareToTotalMinutes) ||
            (compareFromTotalMinutes >= currentFromTotalMinutes && compareFromTotalMinutes < currentToTotalMinutes) ||
            (compareToTotalMinutes > currentFromTotalMinutes && compareToTotalMinutes <= currentToTotalMinutes)
          ) {
            return false
          }
        }
      }
    }
    return true
  }
  

  // Holidays
  public async createHolidayByDid(
    didId: number,
    createHolidaysDto: CreateHolidaysDto,
  ) {
    try {
      const holiday = await this.repository.checkOverlappingHolidays(didId, createHolidaysDto.fromDate, createHolidaysDto.toDate)
      if (holiday) {
        throw new BadRequestException(`The provided dates overlaps with the existing vacation '${holiday.name}'. Please update accordingly`)
      }
      return await this.repository.createHoliday(
        didId,
        createHolidaysDto
      )
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async updateHoliday(id: number, updateHolidaysDto: UpdateHolidaysDto) {
    try {
      const holiday = await this.repository.findHolidaysById(id)
      if (holiday) {
        const holidayExists = await this.repository.checkOverlappingHolidays(holiday.didId, updateHolidaysDto.fromDate, updateHolidaysDto.toDate)
        if (holidayExists && holidayExists?.id !== id) {
          throw new BadRequestException(`The provided dates overlaps with the existing vacation '${holidayExists.name}'. Please update accordingly`)
        }
      }
      return await this.repository.updateHoliday(id, updateHolidaysDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async removeHoliday(id: number) {
    try {
      return await this.repository.removeHoliday(id)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async findHolidayByDidId(didId: number): Promise<Holidays[]> {
    try {
      return await this.repository.findHolidayByDidId(didId)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  // Keywords
  public async createKeywordsByDid(
    didId: number,
    createKeywordsDto: CreateKeywordsDto,
  ) {
    try {
      return await this.repository.createKeywords(
        didId,
        createKeywordsDto
      )
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async updateKeywords(id: number, updateKeywordsDto: UpdateKeywordsDto) {
    try {
      return await this.repository.updateKeywords(id, updateKeywordsDto)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async removeKeywords(id: number) {
    try {
      return await this.repository.removeKeywords(id)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async findKeywordsByDidId(didId: number): Promise<Keywords[]> {
    try {
      return await this.repository.findKeywordByDidId(didId)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  // Auto-Responder

  public async updateAutoResponderFlagByDidId(id: number, autoResponder: boolean, autoRespondOncePerContact: boolean) {
    try {
      return await this.repository.updateAutoResponderFlagByDidId(id, autoResponder, autoRespondOncePerContact)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async sendOnlyOneResponsePerDay(didId: number) {
    try {
      return this.repository.sendOneResponsePerDay(didId)
    } catch (error) {
      throw new BadRequestException(error.message)
    }
  }

  public async sendAutoResponse(didId: number, contactId: number, content: string) {
    const isAutoResponderOn = await this.repository.findAutoReponderFlagByDidId(didId)
    if (isAutoResponderOn) {
      // Auto-Respond to message
      // Check if an auto-response has already been sent for the contact on the current date
      const isAutoResponseSent =
        await this.messagesService.isAutoRespondMessageSentForContact(
          contactId,
        )
      // Check if only one response per day is allowed
      const isOnlyOnceResponseAllowed =
        await this.sendOnlyOneResponsePerDay(didId)
      // If auto-response has been sent yet for the given DID and contact on the current date
      if (isAutoResponseSent && !isOnlyOnceResponseAllowed) {
        // Send the auto-response
        await this.sendConfiguredAutoResponse(
          didId,
          contactId
        )
      } else if (!isOnlyOnceResponseAllowed) {
        // where an auto-response has already been sent for the given DID and contact on the current date and multiple are allowed
        await this.sendConfiguredAutoResponse(
          didId,
          contactId
        )
      }
    } else {
      this.logger.log(
        `Auto responder is not on for did with id: ${didId}`
      )
    }
    this.sendKeywordsAutoResponse(didId, contactId, content)
  }

  // Send hours and vacations message
  public async sendConfiguredAutoResponse(didId: number, contactId: number) {
    const now = new Date()
    let timezone = 'Canada/Eastern'
    // const usersIds = await this.userDidsService.findUserIdsByDidId(didId)
    // for (const userId of usersIds) {
    //   const usersTimezone = await this.settingsService.getTimeZoneOfUser(userId)
    //   if (usersTimezone) {
    //     timezone = usersTimezone
    //     break
    //   }
    // }
    const { hours, minutes } = await this.getCurrentDateInTimezone(timezone);
    let autoResponderMessage = null
    autoResponderMessage = await this.repository.isMessageInHoliday(didId, now)
    autoResponderMessage = autoResponderMessage ? autoResponderMessage : await this.repository.isMessageInsideOfAutoResponderHours(didId, now, hours, minutes)
    try {
      if (autoResponderMessage) {
        await this.sendAutoResponseMessage(contactId, autoResponderMessage)
      }
    } catch (error) {
      this.logger.error(
        `Failed to auto respond to message`,
        error,
      )
    }
  }

  // Send keywords message
  public async sendKeywordsAutoResponse(didId: number, contactId: number, content: string) {
    let autoResponderMessages = []
    autoResponderMessages = await this.repository.doesMessageHaveKeywords(didId, content)
    try {
      if (autoResponderMessages.length > 0) {
        for (const message of autoResponderMessages) {
          await this.sendAutoResponseMessage(contactId, message)
        }
      }
    } catch (error) {
      this.logger.error(
        `Failed to auto respond to message based on keywords`,
        error,
      )
    }
  }

  public async sendAutoResponseMessage(contactId: number, autoResponderMessage: string) {
    const contactObj = await this.repository.findContactByContactId(contactId)
    const senderDid = await this.userDidsService.findByUserAndDidId(
      contactObj.userId,
      contactObj.didId,
    )
    let createMessageDto = new CreateMessageDto()
    createMessageDto.content = autoResponderMessage
    createMessageDto.userId = contactObj.userId || null
    createMessageDto.contactId = contactObj.id || null
    createMessageDto.companyId = contactObj.companyId || null
    createMessageDto.didId = contactObj.didId || null
    createMessageDto.autoresponded = true
    const autoRespondedMessage = await this.messagesService.sendAndSaveSenderMessage(senderDid, contactObj, createMessageDto)

    if (autoRespondedMessage) {
      this.eventEmitter.emit(
        'save.recipient.message',
        new SaveRecipientMessageEvent(
          senderDid.did,
          contactObj.phoneNumber,
          createMessageDto,
          senderDid.id,
          true,
        ),
      )
    }
  }

  public async getCurrentDateInTimezone(timezone: string): Promise<any> {
    const hours = moment().tz(timezone).hours()
    const minutes = moment().tz(timezone).minutes()

    return { hours, minutes }
  }
}
