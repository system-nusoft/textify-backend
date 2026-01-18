import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service'
import { Contacts, ScheduledMessages } from '@prisma/client'
import { CreateScheduledMessageDto, UpdateScheduledMessageDto } from '../dto'
import { PaginationDto } from 'src/common'
@Injectable()
export class ScheduledMessagesRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(
    contactId: number,
    createScheduledMessageDto: CreateScheduledMessageDto,
  ): Promise<ScheduledMessages> {
    const { content, scheduledTime, fileLocations } = createScheduledMessageDto
    const scheduledMessage = await this.prisma.scheduledMessages.create({
      data: {
        contactId: contactId,
        content,
        scheduledTime,
      },
    })

    if (fileLocations?.length) {
      for (const file of fileLocations) {
        const extractedPath = await this.extractS3PathFromUrl(file)
        await this.prisma.scheduledMessagesAttachments.create({
          data: {
            s3ObjectKey: extractedPath,
            scheduledMessageId: scheduledMessage.id,
          },
        })
      }
    }
    return scheduledMessage
  }

  public async update(
    id: number,
    updateScheduledMessageDto: UpdateScheduledMessageDto,
  ): Promise<ScheduledMessages> {
    const fileLocations = updateScheduledMessageDto?.fileLocations
    if (fileLocations) {
      delete updateScheduledMessageDto.fileLocations
    }
    await this.prisma.scheduledMessagesAttachments.deleteMany({
      where: {
        scheduledMessageId: id,
      },
    })
    if (fileLocations?.length) {
      for (const file of fileLocations) {
        const extractedPath = await this.extractS3PathFromUrl(file)
        await this.prisma.scheduledMessagesAttachments.create({
          data: {
            s3ObjectKey: extractedPath,
            scheduledMessageId: id,
          },
        })
      }
    }
    return await this.prisma.scheduledMessages.update({
      where: {
        id,
      },
      data: updateScheduledMessageDto,
    })
  }

  public async remove(id: number): Promise<ScheduledMessages> {
    await this.prisma.scheduledMessagesAttachments.deleteMany({
      where: {
        scheduledMessageId: id,
      },
    })
    return await this.prisma.scheduledMessages.delete({
      where: {
        id,
      },
    })
  }

  public async findByContactId(
    contactId: number,
    paginationDto: PaginationDto,
  ): Promise<ScheduledMessages[]> {
    const { page, limit, search } = paginationDto
    const skip = (page - 1) * limit
    const now = new Date()
    let whereObj: any = {
      contactId: {
        in: [contactId],
      },
      scheduledTime: {
        gte: now,
      },
    }
    if (search) {
      whereObj = {
        contactId: {
          in: [contactId],
        },
        OR: [
          {
            content: {
              contains: search,
            },
          },
        ],
      }
    }
    const scheduledMessages = await this.prisma.scheduledMessages.findMany({
      skip,
      take: limit,
      where: whereObj,
      orderBy: {
        updatedAt: 'desc',
      },
      include: {
        ScheduledMessagesAttachments: {
          select: {
            s3ObjectKey: true,
          },
          where: {
            deletedAt: null,
          },
        },
      },
    })

    await scheduledMessages.forEach(scheduledMessage => {
      if (scheduledMessage.ScheduledMessagesAttachments.length) {
        scheduledMessage['fileLocations'] = []
        scheduledMessage.ScheduledMessagesAttachments.forEach(attachment => {
          scheduledMessage['fileLocations'].push(
            `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com${attachment.s3ObjectKey}`,
          )
        })
      }
      delete scheduledMessage.ScheduledMessagesAttachments
    })
    return scheduledMessages
  }

  public async findCountByContactId(contactId: number): Promise<number> {
    const now = new Date()
    const scheduledMessages = await this.prisma.scheduledMessages.findMany({
      where: {
        contactId,
        scheduledTime: {
          gte: now,
        },
      },
    })
    return scheduledMessages.length
  }

  public async getUnsentScheduledMessages(): Promise<ScheduledMessages[]> {
    const now = new Date()
    const scheduledMessages = await this.prisma.scheduledMessages.findMany({
      where: {
        scheduledTime: {
          lte: now,
        },
        isSent: false,
        failedCounts: {
          lte: 5,
        },
      },
      include: {
        ScheduledMessagesAttachments: {
          select: {
            s3ObjectKey: true,
          },
          where: {
            deletedAt: null,
          },
        },
      },
    })

    await scheduledMessages.forEach(scheduledMessage => {
      if (scheduledMessage.ScheduledMessagesAttachments.length) {
        scheduledMessage['fileLocations'] = []
        scheduledMessage.ScheduledMessagesAttachments.forEach(attachment => {
          scheduledMessage['fileLocations'].push(
            `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com${attachment.s3ObjectKey}`,
          )
        })
      }
      delete scheduledMessage.ScheduledMessagesAttachments
    })
    return scheduledMessages
  }

  public async updateStatus(
    id: number,
    scheduledMessages: ScheduledMessages,
  ): Promise<ScheduledMessages> {
    return await this.prisma.scheduledMessages.update({
      where: {
        id,
      },
      data: scheduledMessages,
    })
  }

  public async findContactByScheduledMessage(
    contactId: number,
  ): Promise<Contacts> {
    return this.prisma.contacts.findUnique({
      where: {
        id: contactId,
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

  public async deleteScheduledMessagesByContactIds(contactIds: number[]) {
    await this.prisma.scheduledMessages.deleteMany({
      where: {
        contactId: {
          in: contactIds,
        },
      },
    })
  }

  // async findContactByScheduledMessageIdAndUserId(id: number, userId: number) {
  //   const scheduledMessage = await this.prisma.scheduledMessages.findFirst({
  //     where: {
  //       id
  //     }
  //   })
  //   if (scheduledMessage) {
  //     return await this.prisma.contacts.findFirst({
  //       where: {
  //         userId,
  //         id: scheduledMessage.contactId
  //       },
  //     })
  //   } else {
  //     return scheduledMessage
  //   }
  // }

  async findContactByScheduledMessageIdAndDidIds(id: number, didIds: number[]) {
    const scheduledMessage = await this.prisma.scheduledMessages.findFirst({
      where: {
        id,
      },
    })
    if (scheduledMessage) {
      return await this.prisma.contacts.findFirst({
        where: {
          didId: {
            in: didIds,
          },
          id: scheduledMessage.contactId,
        },
      })
    } else {
      return scheduledMessage
    }
  }
}
