import { Injectable, Logger } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { ActivityHistory, Prisma } from '@prisma/client'
import { ActivityHistoryDto } from './dto/activity-history.dto'

@Injectable()
export class ActivityHistoryService {
  private logger = new Logger(ActivityHistoryService.name)
  constructor(private prismaService: PrismaService) {
    prismaService.$on<any>('query', (event: Prisma.QueryEvent) => {
      console.log('Query: ' + event.query)
      console.log('Params:' + event.params)
      console.log('Duration: ' + event.duration + 'ms')
    })
  }

  public async create(
    activityHistoryDto: ActivityHistoryDto,
  ): Promise<ActivityHistory> {
    try {
      this.logger.log(`Creating activity history`)
      return await this.prismaService.activityHistory.create({
        data: {
          ...activityHistoryDto,
        },
      })
    } catch (e) {
      this.logger.log('Error saving activity history', e)
    }
  }

  async getActivityHistoryByCompanyId(companyId: number) {
    return await this.prismaService.$queryRaw`
    SELECT id, createdAt, updatedAt,
    CONCAT(label,' ', action,' ', 
    DATE_FORMAT(CONVERT_TZ(date, 'UTC', 'America/Toronto'), '%Y-%m-%d %h:%i:%s %p')) as activity 
    FROM activityHistory 
    WHERE companyId = ${companyId}
    ORDER BY createdAt DESC
    `
  }
}
