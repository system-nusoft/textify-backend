import { Global, Module } from '@nestjs/common'
import { ActivityHistoryService } from './activity-history.service';

@Global()
@Module({
  providers: [ActivityHistoryService],
  exports: [ActivityHistoryService],
})
export class ActivityHistoryModule {}
