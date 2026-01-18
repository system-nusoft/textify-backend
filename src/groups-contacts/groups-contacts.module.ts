import { Module } from '@nestjs/common'
import { GroupsContactsService } from './groups-contacts.service'
import { GroupsContactsRepository } from './repositories'

@Module({
  imports: [],
  controllers: [],
  providers: [GroupsContactsService, GroupsContactsRepository],
  exports: [GroupsContactsService],
})
export class GroupsContactsModule {}
