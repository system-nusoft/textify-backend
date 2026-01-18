import { Module } from '@nestjs/common'
import { ContactsController } from './contacts.controller'
import { ContactsService } from './contacts.service'
import { ContactsRepository } from './repositories/contacts.repository'
import { MessagesModule } from '../messages'
import { UsersDidsModule } from '../users-dids/users-dids.module'
import { WebSocketsModule } from '../websockets'
import { SettingsModule } from '../settings/settings.module'
import { NotesModule } from '../notes/notes.module'
import { ScheduledMessagesModule } from '../scheduled-messages'
import { AutoResponderModule } from '../auto-responder/auto-responder.module'
import { EventsModule } from '../events/events.module'
import { NotificationModule } from '../notification'
import { FileExtensionValidator } from './middleware/file-extensions.validator'

@Module({
  imports: [
    MessagesModule,
    UsersDidsModule,
    WebSocketsModule,
    SettingsModule,
    NotesModule,
    ScheduledMessagesModule,
    AutoResponderModule,
    EventsModule,
    NotificationModule
  ],
  controllers: [ContactsController],
  providers: [ContactsService, ContactsRepository, FileExtensionValidator],
  exports: [ContactsService],
})
export class ContactsModule {}
