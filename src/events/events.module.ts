import { Module } from '@nestjs/common';
import { EventsRepository } from './repositories/events.repository';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { MessagesModule } from '../messages';
import { UsersDidsModule } from '../users-dids/users-dids.module';

@Module({
    imports: [UsersDidsModule, MessagesModule],
    controllers: [EventsController],
    providers: [EventsService, EventsRepository],
    exports: [EventsService]
})
export class EventsModule {}
