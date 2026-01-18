import { Module } from '@nestjs/common'
import { PushNotificationService } from './push-notification.service'
import { ConfigModule } from '@nestjs/config'
import { EmailService } from './email.service'

@Module({
  imports: [ConfigModule],
  providers: [PushNotificationService, EmailService],
  exports: [PushNotificationService, EmailService],
})
export class NotificationModule {}
