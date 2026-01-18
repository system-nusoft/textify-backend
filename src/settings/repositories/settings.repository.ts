import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateSettingDto } from '../dto/create-setting.dto'
import { UpdateSettingDto } from '../dto/update-setting.dto'
import { SettingDto } from '../dto/setting.dto'
import { Settings } from '@prisma/client'

@Injectable()
export class SettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(createSettingDto: CreateSettingDto): Promise<Settings> {
    return await this.prisma.settings.create({
      data: createSettingDto,
    })
  }

  public findAll(): Promise<Settings[]> {
    return this.prisma.settings.findMany({
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number): Promise<Settings> {
    return await this.prisma.settings.findUnique({
      where: {
        id,
      },
    })
  }

  public async findByUser(userId: number): Promise<any> {
    let settingsData: any = await this.prisma.settings.findUnique({
      where: {
        userId,
      },
      select: {
        id: true,
        emailNotification: true,
        audioNotification: true,
        pushNotification: true,
        vibrateNotification: true,
        timeZone: true,
        createdAt: true,
        updatedAt: true,
        deletedAt: true,
        users: {
          select: {
            email: true,
            additionalEmail: true,
          },
        },
      },
    })
    // In case settings are not configured by a user since inception
    if (!settingsData) {
      const user = await this.prisma.users.findUnique({
        where: {
          id: userId,
        },
      })
      settingsData = {
        email: user?.email,
        additionalEmail: user?.additionalEmail,
      }
    } else {
      settingsData.email = settingsData.users?.email
      settingsData.additionalEmail = settingsData.users?.additionalEmail
      delete settingsData.users
    }
    return settingsData
  }

  public async update(
    id: number,
    updateSettingDto: UpdateSettingDto,
  ): Promise<Settings> {
    return await this.prisma.settings.update({
      where: {
        id,
      },
      data: updateSettingDto,
    })
  }

  public async remove(id: number): Promise<Settings> {
    return await this.prisma.settings.delete({
      where: {
        id,
      },
    })
  }

  public async upsert(userId: number, settingDto: SettingDto) {
    const {
      emailNotification,
      audioNotification,
      pushNotification,
      vibrateNotification,
      email,
      additionalEmail,
      timeZone,
    } = settingDto
    await this.prisma.users.update({
      where: {
        id: userId,
      },
      data: {
        email,
        additionalEmail,
      },
    })
    return await this.prisma.settings.upsert({
      where: {
        userId,
      },
      update: {
        emailNotification,
        audioNotification,
        pushNotification,
        vibrateNotification,
        email,
        additionalEmail,
        timeZone,
        updatedAt: new Date()
      },
      create: {
        userId,
        emailNotification,
        audioNotification,
        pushNotification,
        vibrateNotification,
        email,
        additionalEmail,
        timeZone,
      },
    })
  }

  public async getTimeZoneOfUser(userId: number) {
    const settingsData = await this.prisma.settings.findUnique({
      where: {
        userId,
      },
    })
    return settingsData?.timeZone
  }
}
