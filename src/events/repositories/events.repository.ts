import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service'
import { CreateEventDto } from '../dto/create-event.dto'
import { UpdateEventDto } from '../dto/update-event.dto'
import { Contacts, Frequency, Events } from '@prisma/client'
import { PaginationDto } from '../../common'
import { CreateContactDto } from '../../contacts/dto'

@Injectable()
export class EventsRepository {

  constructor(private readonly prisma: PrismaService) { }

  public async create(
    contactId: number,
    createEventDto: CreateEventDto,
  ): Promise<Events> {
    const fileLocations = createEventDto?.fileLocations
    if (fileLocations) {
      delete createEventDto.fileLocations
    }

    const events = await this.prisma.events.create({
      data: {
        contactId: contactId,
        ...createEventDto
      },
    })
    if (fileLocations?.length) {
      for (const file of fileLocations) {
        const extractedPath = await this.extractS3PathFromUrl(file)
        await this.prisma.eventsAttachments.create({
          data: {
            s3ObjectKey: extractedPath,
            eventId: events.id,
          },
        })
      }
    }
    return events
  }

  public async update(
    id: number,
    updateEventDto: UpdateEventDto,
  ): Promise<Events> {
    const fileLocations = updateEventDto?.fileLocations
    if (fileLocations) {
      delete updateEventDto.fileLocations
    }
    await this.prisma.eventsAttachments.deleteMany({
      where: {
        eventId: id
      }
    })
    if (fileLocations?.length) {
      for (const file of fileLocations) {
        const extractedPath = await this.extractS3PathFromUrl(file)
        await this.prisma.eventsAttachments.create({
          data: {
            s3ObjectKey: extractedPath,
            eventId: id,
          },
        })
      }
    }
    return await this.prisma.events.update({
      where: {
        id,
      },
      data: updateEventDto,
    })
  }

  public async remove(id: number): Promise<Events> {
    await this.prisma.eventsAttachments.deleteMany({
      where: {
        eventId: id
      },
    })
    return await this.prisma.events.delete({
      where: {
        id,
      },
    })
  }

  public async findByContactId(contactId: number, paginationDto: PaginationDto): Promise<Events[]> {
    const { page, limit, search } = paginationDto
    const skip = (page - 1) * limit
    const now = new Date()
    let whereObj: any = {
      contactId: {
        in: [contactId],
      }
    }
    if (search) {
      whereObj = {
        contactId: {
          in: [contactId],
        },
        OR: [
          {
            content: {
              contains: search
            },
          },
        ],
      }
    }
    const events = await this.prisma.events.findMany({
      skip,
      take: limit,
      where: whereObj,
      orderBy: {
        updatedAt: 'desc',
      },
      include: {
        EventsAttachments: {
          select: {
            s3ObjectKey: true
          },
          where: {
            deletedAt: null
          }
        }
      },
    })

    await events.forEach(event => {
      if (event.EventsAttachments.length) {
        event['fileLocations'] = []
        event.EventsAttachments.forEach(attachment => {
          event['fileLocations'].push(`https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com${attachment.s3ObjectKey}`)
        })
      }
      delete event.EventsAttachments
    })
    return events
  }

  public async findCountByContactId(contactId: number): Promise<number> {
    const now = new Date()
    const events = await this.prisma.events.findMany({
      where: {
        contactId
      }
    })
    return events.length
  }

  // async findContactByEventIdAndUserId(id: number, userId: number) {
  //   const event = await this.prisma.events.findFirst({
  //     where: {
  //       id
  //     }
  //   })
  //   if (event) {
  //     return await this.prisma.contacts.findFirst({
  //       where: {
  //         userId,
  //         id: event.contactId
  //       },
  //     })
  //   } else {
  //     return event
  //   }
  // }

  async findContactByEventIdAndDidIds(id: number, didIds: number[]) {
    const event = await this.prisma.events.findFirst({
      where: {
        id
      }
    })
    if (event) {
      return await this.prisma.contacts.findFirst({
        where: {
          didId: {
            in: didIds,
          },
          id: event.contactId
        },
      })
    } else {
      return event
    }
  }

  public async deleteEventsByContactIds(contactIds: number[]) {
    await this.prisma.events.deleteMany({
      where: {
        contactId: {
          in: contactIds,
        },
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

  public async findContactByEvent(contactId: number) : Promise<Contacts> {
    return this.prisma.contacts.findUnique({
      where: {
        id: contactId
      },
    })
  }

  public async updateStatus(
    id: number,
    events: Events,
  ): Promise<Events> {
    return await this.prisma.events.update({
      where: {
        id,
      },
      data: events,
    })
  }

  public async refreshStatusOfSentEvents() {
    const today = new Date()
    const currentDay = today.getDate()
    await this.prisma.events.updateMany({
      where: {
        isSent: true,
        day:{
          lt: currentDay
        }
      },
      data:{
        isSent: false
      }
    })
  }

  public async getUnsentEvents(): Promise<{ monthlyEvents: Events[], annuallyEvents: Events[] }> {
    const today = new Date()
    const currentDay = today.getDate()
    const currentMonth = today.getMonth() + 1 // Month starts from 0 in JavaScript
    const isLastDayOfMonth = await this.isLastDayOfMonth() // Check if it is the last day of the month
    let queryDays: number[] = []
    if (isLastDayOfMonth) {
      queryDays.push(currentDay);
      for (let i = currentDay + 1; i <= 31; i++) {
        // if 29, then we know it is not leap year
        if (i == 29) {
          continue;
        }
        queryDays.push(i);
      }
    } else {
      // It's not the last day of the month, so we just add the current day
      queryDays.push(currentDay);
    }
    // Retrieve monthly events for the current day
    const monthlyEvents = await this.prisma.events.findMany({
      where: {
        day: {
          // can be  [30, 31], [28, 30, 31], [29, 30, 31], [31]
          in: queryDays
        },
        frequency: Frequency.MONTHLY,
        time: {
          lte: today,
        },
        isSent: false,
        failedCounts: {
          lte: 5
        }
      },
      include: {
        EventsAttachments: {
          select: {
            s3ObjectKey: true
          },
          where: {
            deletedAt: null
          }
        }
      },
    })

    await monthlyEvents.forEach(event => {
      if (event.EventsAttachments.length) {
        event['fileLocations'] = []
        event.EventsAttachments.forEach(attachment => {
          event['fileLocations'].push(`https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com${attachment.s3ObjectKey}`)
        })
      }
      delete event.EventsAttachments
    })

    // Retrieve annually events for the current month and day
    const annuallyEvents = await this.prisma.events.findMany({
      where: {
        day: currentDay,
        month: currentMonth,
        frequency: Frequency.ANNUALLY,
        time: {
          lte: today,
        },
        isSent: false,
        failedCounts: {
          lte: 5
        }
      },
      include: {
        EventsAttachments: {
          select: {
            s3ObjectKey: true
          },
          where: {
            deletedAt: null
          }
        }
      },
    })

    await annuallyEvents.forEach(event => {
      if (event.EventsAttachments.length) {
        event['fileLocations'] = []
        event.EventsAttachments.forEach(attachment => {
          event['fileLocations'].push(`https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com${attachment.s3ObjectKey}`)
        })
      }
      delete event.EventsAttachments
    })

    return { monthlyEvents, annuallyEvents }
  }

  public async findContactByUserIdAndDidId(
    userId: number,
    didId: number,
    phoneNumber: string,
  ) {
    return await this.prisma.contacts.findFirst({
      where: {
        phoneNumber,
        userId,
        didId,
      },
    })
  }

  public async createContact(
    userId: number,
    companyId: number,
    didId: number,
    createContactDto: CreateContactDto,
  ): Promise<Contacts> {
    return this.prisma.contacts.create({
      data: {
        userId,
        companyId,
        didId,
        ...createContactDto,
      },
    })
  }

  public async isLastDayOfMonth(): Promise<boolean> {
    const currentDate = new Date(); // 30th april (30 days) | 30th march (31 days) | 28th February (non leap year) | 28th February (leap year) | 29th February (leap year)
    const currentDay = currentDate.getDate(); // 30         | 30                   | 28                            | 28                        | 29
    const tomorrow = new Date(currentDate); // 30th april   | 30th March           | 28th February                 | 28th February             | 29th February
    tomorrow.setDate(currentDay + 1); // 1st May            | 31st March           | 1st March                     | 29th February             | 1st March
    return tomorrow.getDate() === 1; // true                | false                | true                          | false                     | true
  }
}