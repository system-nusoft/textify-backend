import { Module } from '@nestjs/common'
import { MessagesController } from './messages.controller'
import { VoipModule } from '../voip/voip.module'
import { MessagesService } from './messages.service'
import { NotificationModule } from '../notification'
import { EmailService } from '../notification/email.service'
import { WebSocketsModule } from '../websockets'
import { StripeSubscriptionsModule } from '../stripe-subscriptions'

@Module({
  imports: [VoipModule, NotificationModule, WebSocketsModule, StripeSubscriptionsModule],
  controllers: [MessagesController],
  providers: [MessagesService, EmailService],
  exports: [MessagesService],
})
export class MessagesModule {}
