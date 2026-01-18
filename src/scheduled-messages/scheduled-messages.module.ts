import { Module } from '@nestjs/common'
import { ScheduledMessagesRepository } from './repositories'
import { ScheduledMessagesController } from './scheduled-messages.controller'
import { ScheduledMessagesService } from './scheduled-messages.service'
import { MessagesModule } from 'src/messages'
import { UsersDidsModule } from 'src/users-dids/users-dids.module'
@Module({
  imports: [UsersDidsModule, MessagesModule],
  controllers: [ScheduledMessagesController],
  providers: [ScheduledMessagesService, ScheduledMessagesRepository],
  exports: [ScheduledMessagesService],
})
export class ScheduledMessagesModule {}
