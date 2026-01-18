import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { WebSocketsInterface } from './interfaces'
import { WebSocketMessageDto } from './dtos'
import { UseGuards } from '@nestjs/common'
import { WebSocketGuard } from '../auth/guards/websocket.guard'
import { WebSocketsMiddleware } from './middlewares/websockets.middleware'

@WebSocketGateway({
  namespace: 'events',
})
@UseGuards(WebSocketGuard)
export class WebSocketsService {
  @WebSocketServer()
  server: Server<any, WebSocketsInterface>

  afterInit(client: Socket) {
    client.use(WebSocketsMiddleware() as any)
  }

  // Default acknowledgement is message
  @SubscribeMessage('message')
  handleMessage(client: any, payload: any): string {
    return 'Hello World!'
  }

  notifyMessage(message: WebSocketMessageDto) {
    this.server.emit('newMessage', message)
  }
}
