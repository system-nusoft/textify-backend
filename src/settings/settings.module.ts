import { Module } from '@nestjs/common'
import { SettingsRepository } from './repositories/settings.repository'
import { SettingsController } from './settings.controller'
import { SettingsService } from './settings.service'

@Module({
  imports: [],
  controllers: [SettingsController],
  providers: [SettingsService, SettingsRepository],
  exports: [SettingsService]
})
export class SettingsModule {}
