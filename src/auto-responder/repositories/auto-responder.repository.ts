import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service'
import {
  Contacts,
  Holidays,
  Keywords,
  WorkingDays,
  WorkingHours,
} from '@prisma/client'
import {
  CreateWorkingDaysDto,
  UpdateWorkingDaysDto,
  CreateHolidaysDto,
  UpdateHolidaysDto,
  CreateKeywordsDto,
  UpdateKeywordsDto,
} from '../dto'

@Injectable()
export class AutoResponderRepository {
  constructor(private readonly prisma: PrismaService) {}

  // Working Days
  public async createWorkingDaysWithHours(
    didId: number,
    createWorkingDaysDto: CreateWorkingDaysDto,
  ) {
    // Get each day from array
    for (const day of createWorkingDaysDto.weekdays) {
      let workingDayId = 0
      // Check if a row already exists for same didId and weekday
      const workingDayExists = await this.prisma.workingDays.findFirst({
        where: {
          didId,
          weekday: day,
        },
      })
      if (workingDayExists) {
        await this.prisma.workingDays.update({
          where: {
            id: workingDayExists.id,
          },
          data: {
            content: createWorkingDaysDto.content,
            twentyFourHours: createWorkingDaysDto.twentyFourHours,
          },
        })
        workingDayId = workingDayExists.id
        // Delete older working hours associated with the working day
        await this.prisma.workingHours.deleteMany({
          where: {
            workingDayId: workingDayId,
          },
        })
      } else {
        const workingDay = await this.prisma.workingDays.create({
          data: {
            didId,
            weekday: day,
            content: createWorkingDaysDto.content,
          },
        })
        workingDayId = workingDay.id
      }
      for (const item of createWorkingDaysDto.workingHours) {
        await this.prisma.workingHours.create({
          data: {
            workingDayId: workingDayId,
            ...item,
          },
        })
      }
    }
    return {
      message: 'Working days added successfully',
    }
  }

  public async updateWorkingDaysWithHours(
    id: number,
    updateWorkingDaysDto: UpdateWorkingDaysDto,
  ) {
    // Update existing working day table
    await this.prisma.workingDays.update({
      where: {
        id,
      },
      data: {
        weekday: updateWorkingDaysDto.weekday,
        content: updateWorkingDaysDto.content,
        twentyFourHours: updateWorkingDaysDto.twentyFourHours,
      },
    })
    // Delete older working hours associated with the working day
    await this.prisma.workingHours.deleteMany({
      where: {
        workingDayId: id,
      },
    })
    for (const item of updateWorkingDaysDto.workingHours) {
      await this.prisma.workingHours.create({
        data: {
          workingDayId: id,
          ...item,
        },
      })
    }
    return await this.prisma.workingDays.findFirst({
      where: {
        id,
      },
      include: {
        WorkingHours: {
          select: {
            from: true,
            to: true,
          },
          where: {
            deletedAt: null,
          },
        },
      },
    })
  }

  public async findWorkingDaysWithHoursByDidId(
    didId: number,
  ): Promise<WorkingDays[]> {
    const workingDays = await this.prisma.workingDays.findMany({
      where: {
        didId: didId,
      },
      include: {
        WorkingHours: {
          select: {
            from: true,
            to: true,
          },
          where: {
            deletedAt: null,
          },
        },
      },
    })
    // Convert working hours to ISO format
    // const workingDaysWithISOFormat = workingDays.map(day => ({
    //   ...day,
    //   WorkingHours: day.WorkingHours.map(hours => ({
    //     ...hours,
    //     from: this.convertToISOFormat(hours.from),
    //     to: this.convertToISOFormat(hours.to),
    //   })),
    // }));

    // return workingDaysWithISOFormat;
    return workingDays
  }

  private convertToISOFormat(timeString: string): string {
    const [hours, minutes] = timeString.split(':').map(Number)
    if (hours >= 0 && minutes >= 0) {
      const date = new Date()
      date.setHours(hours)
      date.setMinutes(minutes)
      return date.toISOString()
    } else {
      return timeString
    }
  }

  public async removeWorkingDaysWithHours(workingDayId: number) {
    await this.prisma.workingHours.deleteMany({
      where: {
        workingDayId,
      },
    })

    await this.prisma.workingDays.delete({
      where: {
        id: workingDayId,
      },
    })
    return {
      message: 'Working days deleted successfully',
    }
  }

  public async ifBusinessHoursOverlaps(
    didId: number,
    weekdays: number[],
    startTime: string,
    endTime: string,
    isTwentyFourHours: boolean,
  ) {
    let hoursAreOverlapping = false
    const workingDays = await this.prisma.workingDays.findMany({
      where: {
        didId,
        twentyFourHours: isTwentyFourHours,
        weekday: {
          in: weekdays,
        },
      },
      include: {
        WorkingHours: {
          where: {
            deletedAt: null,
          },
        },
      },
    })
    if (workingDays) {
      for (const workingDay of workingDays) {
        hoursAreOverlapping = await this.checkIfOverlappingHoursExists(
          workingDay.WorkingHours,
          startTime,
          endTime,
        )
        if (hoursAreOverlapping) {
          return workingDay
        }
      }
    }
    return null
  }

  public async checkIfOverlappingHoursExists(
    workingHours: WorkingHours[],
    startTime: string,
    endTime: string,
  ): Promise<boolean> {
    let isWithinAutoResponderHours = false
    // Extract the time components from startTime
    const [startHours, startMinutes] = startTime.split(':').map(Number)
    const [endHours, endMinutes] = endTime.split(':').map(Number)
    for (const workingHour of workingHours) {
      try {
        const [fromHours, fromMinutes] = workingHour.from.split(':').map(Number)
        const [toHours, toMinutes] = workingHour.to.split(':').map(Number)

        // Compare the time components to check if startTime falls within autoresponder hours
        let isAfterFromTime =
          startHours > fromHours ||
          (startHours === fromHours && startMinutes >= fromMinutes)
        let isBeforeToTime =
          startHours < toHours ||
          (startHours === toHours && startMinutes <= toMinutes)

        if (isAfterFromTime && isBeforeToTime) {
          isWithinAutoResponderHours = true
          break // Break the loop as we already know it's within autoresponder hours
        }

        // Compare the time components to check if endtime falls within autoresponder hours
        isAfterFromTime =
          endHours > fromHours ||
          (endHours === fromHours && endMinutes >= fromMinutes)
        isBeforeToTime =
          endHours < toHours ||
          (endHours === toHours && endMinutes <= toMinutes)

        if (isAfterFromTime && isBeforeToTime) {
          isWithinAutoResponderHours = true
          break // Break the loop as we already know it's within autoresponder hours
        }
      } catch (error) {
        // Handle any potential errors
        isWithinAutoResponderHours = false
      }
    }
    return isWithinAutoResponderHours
  }

  // Function to convert HH:mm formatted string to minutes
  public async timeToMinutes(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number)
    return (await hours) * 60 + minutes
  }

  public async findWorkingDaysById(id: number): Promise<WorkingDays> {
    return await this.prisma.workingDays.findUnique({
      where: {
        id,
      },
    })
  }

  // Holidays
  public async createHoliday(
    didId: number,
    createHolidaysDto: CreateHolidaysDto,
  ): Promise<Holidays> {
    return await this.prisma.holidays.create({
      data: {
        didId,
        ...createHolidaysDto,
      },
    })
  }

  public async updateHoliday(
    id: number,
    updateHolidaysDto: UpdateHolidaysDto,
  ): Promise<Holidays> {
    return await this.prisma.holidays.update({
      where: {
        id,
      },
      data: updateHolidaysDto,
    })
  }

  public async removeHoliday(id: number): Promise<Holidays> {
    return await this.prisma.holidays.delete({
      where: {
        id,
      },
    })
  }

  public async findHolidayByDidId(didId: number): Promise<Holidays[]> {
    return await this.prisma.holidays.findMany({
      where: {
        didId,
      },
      orderBy: [
        {
          createdAt: 'desc',
        },
      ],
    })
  }

  public async checkOverlappingHolidays(
    didId: number,
    startDate: Date,
    endDate: Date,
  ) {
    const holiday = await this.prisma.holidays.findFirst({
      where: {
        didId,
        OR: [
          {
            // Start date falls within an existing holiday
            AND: [
              {
                fromDate: {
                  lte: startDate,
                },
              },
              {
                toDate: {
                  gte: startDate,
                },
              },
            ],
          },
          {
            // End date falls within an existing holiday
            AND: [
              {
                fromDate: {
                  lte: endDate,
                },
              },
              {
                toDate: {
                  gte: endDate,
                },
              },
            ],
          },
        ],
      },
    })
    return holiday
  }

  public async findHolidaysById(id: number): Promise<Holidays> {
    return await this.prisma.holidays.findUnique({
      where: {
        id,
      },
    })
  }

  // Keywords
  public async createKeywords(
    didId: number,
    createKeywordsDto: CreateKeywordsDto,
  ): Promise<Keywords> {
    return await this.prisma.keywords.create({
      data: {
        didId,
        content: createKeywordsDto?.content,
        name: createKeywordsDto?.name,
        isActive: createKeywordsDto?.isActive,
        keywords: createKeywordsDto?.keywordsArray?.join(','),
      },
    })
  }

  public async updateKeywords(
    id: number,
    updateKeywordsDto: UpdateKeywordsDto,
  ): Promise<Keywords> {
    return await this.prisma.keywords.update({
      where: {
        id,
      },
      data: {
        content: updateKeywordsDto?.content,
        name: updateKeywordsDto?.name,
        isActive: updateKeywordsDto?.isActive,
        keywords: updateKeywordsDto?.keywordsArray?.join(','),
      },
    })
  }

  public async removeKeywords(id: number): Promise<Keywords> {
    return await this.prisma.keywords.delete({
      where: {
        id,
      },
    })
  }

  public async findKeywordByDidId(didId: number): Promise<Keywords[]> {
    return await this.prisma.keywords.findMany({
      where: {
        didId,
      },
      orderBy: [
        {
          createdAt: 'desc',
        },
      ],
    })
  }

  public async updateAutoResponderFlagByDidId(
    didId: number,
    autoResponder: boolean,
    autoRespondOncePerContact: boolean,
  ) {
    return await this.prisma.dids.update({
      where: {
        id: didId,
      },
      data: {
        autoResponderOn: autoResponder,
        autoRespondOncePerContact: autoRespondOncePerContact,
      },
    })
  }

  public async findAutoReponderFlagByDidId(id: number): Promise<boolean> {
    let autoResponderFlag = false
    const did = await this.prisma.dids.findFirst({
      where: {
        id,
      },
    })
    if (!did) {
      autoResponderFlag = false
    } else {
      autoResponderFlag = did.autoResponderOn
    }
    return autoResponderFlag
  }

  public async isMessageInHoliday(
    didId: number,
    messageDate: Date,
  ): Promise<string> {
    let holidayMessage = null
    const holiday = await this.prisma.holidays.findFirst({
      where: {
        didId: didId,
        AND: [
          { fromDate: { lte: messageDate } },
          { toDate: { gte: messageDate } },
        ],
      },
    })
    if (holiday) {
      holidayMessage = holiday.content
    }
    return holidayMessage
  }

  public async isMessageInsideOfAutoResponderHours(
    didId: number,
    messageDate: Date,
    hours,
    minutes,
  ): Promise<string> {
    let messageInsideOfAutoResponderHours = null
    const weekdayNumber = messageDate.getDay() // 0 (Sunday) through 6 (Saturday)
    const workingDay = await this.prisma.workingDays.findFirst({
      where: {
        didId: didId,
        weekday: weekdayNumber,
      },
      include: {
        WorkingHours: {
          // Include the related working hours for the working day
          where: {
            deletedAt: null,
          },
        },
      },
    })
    if (workingDay) {
      let isMessageInsideOfAutoResponderHours = true
      isMessageInsideOfAutoResponderHours =
        await this.checkIfMessageFallsInsideAutoResponderHours(
          workingDay,
          hours,
          minutes,
        )
      if (isMessageInsideOfAutoResponderHours) {
        messageInsideOfAutoResponderHours = workingDay.content
      }
    }
    return messageInsideOfAutoResponderHours
  }

  public async checkIfMessageFallsInsideAutoResponderHours(
    workingDay: any,
    hours: number,
    minutes: number,
  ): Promise<boolean> {
    let isWithinAutoResponderHours = false
    const messageHours = hours
    const messageMinutes = minutes
    for (const workingHour of workingDay.WorkingHours) {
      try {
        const fromTime = workingHour.from.split(':')
        const toTime = workingHour.to.split(':')
        const fromHours = fromTime[0]
        const fromMinutes = fromTime[1]
        const toHours = toTime[0]
        const toMinutes = toTime[1]

        // Compare the time components to check if messageTime falls within autoresponder hours
        const isAfterFromTime =
          messageHours > +fromHours ||
          (messageHours === +fromHours && messageMinutes >= +fromMinutes)
        const isBeforeToTime =
          messageHours < +toHours ||
          (messageHours === +toHours && messageMinutes <= +toMinutes)
        if (isAfterFromTime && isBeforeToTime) {
          isWithinAutoResponderHours = true
          break // Break the loop as we already know it's within autoresponder hours
        }
      } catch (error) {
        isWithinAutoResponderHours = false
      }
    }
    return isWithinAutoResponderHours
  }

  public async doesMessageHaveKeywords(
    didId: number,
    message: string,
  ): Promise<string[]> {
    let keywordsMessage = []

    const keywords = await this.prisma.keywords.findMany({
      where: {
        didId: didId,
        isActive: true,
      },
    })

    if (keywords) {
      for (const item of keywords) {
        const keywordsList = await item.keywords.split(',')
        for (const keyword of keywordsList) {
          if (
            await message.toLowerCase().includes(keyword.toLowerCase().trim())
          ) {
            keywordsMessage.push(item.content)
            break // If a keyword is found, break current keyword's loop and check the next keyword object
          }
        }
      }
    }
    return keywordsMessage
  }

  public async findContactByContactId(contactId: number): Promise<Contacts> {
    return this.prisma.contacts.findUnique({
      where: {
        id: contactId,
      },
    })
  }

  public async sendOneResponsePerDay(didId: number): Promise<boolean> {
    let sendOneResponsePerDay = false
    const did = await this.prisma.dids.findFirst({
      where: {
        id: didId,
        autoRespondOncePerContact: true,
      },
    })
    if (did) {
      sendOneResponsePerDay = true
    }
    return sendOneResponsePerDay
  }
}
