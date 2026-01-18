import { Injectable } from '@nestjs/common'
import { CreateSettingDto } from './dto/create-setting.dto'
import { UpdateSettingDto } from './dto/update-setting.dto'
import { SettingsRepository } from './repositories/settings.repository'
import { SettingDto } from './dto/setting.dto'

@Injectable()
export class SettingsService {
  constructor(private readonly repository: SettingsRepository) {}

  public findAll() {
    return this.repository.findAll()
  }

  public async findByUser(userId: number) {
    const settings = await this.repository.findByUser(userId)
    return settings
  }

  public async update(id: number, updateSettingDto: UpdateSettingDto) {
    return await this.repository.update(id, updateSettingDto)
  }

  public async remove(id: number) {
    return await this.repository.remove(id)
  }

  public async upsert(userId: number, settingDto: SettingDto) {
    return await this.repository.upsert(userId, settingDto)
  }

  public async upsertDefaults(userId: number) {
    let settings = await this.findByUser(userId)
    if (!settings) {
      const settingDto = new SettingDto()
      settingDto.pushNotification = true
      settingDto.audioNotification = true
      settingDto.vibrateNotification = true
      settings = await this.repository.upsert(userId, settingDto)
    }
    return settings
  }

  public async getTimeZoneOfUser(userId: number) {
    return await this.repository.getTimeZoneOfUser(userId)
  }
}
