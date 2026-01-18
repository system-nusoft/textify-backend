import { Module } from '@nestjs/common';
import { AutoResponderService } from './auto-responder.service';
import { AutoResponderRepository } from './repositories/auto-responder.repository';
import { AutoResponderController } from './auto-responder.controller';
import { UsersDidsModule } from 'src/users-dids/users-dids.module';
import { MessagesModule } from 'src/messages';
import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [UsersDidsModule, MessagesModule, SettingsModule],
  controllers: [AutoResponderController],
  providers: [AutoResponderService, AutoResponderRepository],
  exports: [AutoResponderService]
})
export class AutoResponderModule {}
