import { Module } from '@nestjs/common'
import { DidsService } from './dids.service'
import { DidsController } from './dids.controller'
import { UsersDidsModule } from '../users-dids/users-dids.module'
import { MessagesModule } from '../messages'
import { ContactsModule } from '../contacts/contacts.module'
import { AutoResponderModule } from 'src/auto-responder/auto-responder.module'
import { GroupsModule } from '../groups'

@Module({
  imports: [
    UsersDidsModule,
    MessagesModule,
    ContactsModule,
    AutoResponderModule,
    GroupsModule,
  ],
  controllers: [DidsController],
  providers: [DidsService],
  exports: [DidsService],
})
export class DidsModule {}
