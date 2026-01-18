import { Module } from '@nestjs/common'
import { WebSocketsService } from './websockets.service'

@Module({
  imports: [],
  providers: [WebSocketsService],
  exports: [WebSocketsService],
})
export class WebSocketsModule {}
