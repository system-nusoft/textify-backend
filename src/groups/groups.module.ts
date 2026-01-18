import { Module } from '@nestjs/common'
import { GroupsService } from './groups.service'
import { GroupsContactsModule } from '../groups-contacts'
import { GroupsRepository } from './repositories'
import { WebSocketsModule } from '../websockets'

@Module({
  imports: [GroupsContactsModule, WebSocketsModule],
  controllers: [],
  providers: [GroupsService, GroupsRepository],
  exports: [GroupsService],
})
export class GroupsModule {}
