import { Module } from '@nestjs/common';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';
import { NotesRepository } from './repositories/notes.repository';
import { UsersDidsModule } from '../users-dids/users-dids.module';

@Module({
    imports: [UsersDidsModule],
    controllers: [NotesController],
    providers: [NotesService, NotesRepository],
    exports: [NotesService]
})
export class NotesModule {}
