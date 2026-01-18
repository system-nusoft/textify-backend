import { Module } from '@nestjs/common'
import { UsersService } from './users.service'
import { UsersController } from './users.controller'
import { DidsModule } from '../dids/dids.module'
import { SettingsModule } from '../settings/settings.module'
import { NotificationModule } from '../notification'
import { RolesModule } from '../roles/roles.module'

@Module({
  imports: [DidsModule, SettingsModule, NotificationModule, RolesModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
