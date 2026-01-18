import { Socket } from 'socket.io'
import { WebSocketGuard } from 'src/auth/guards/websocket.guard'

export type SocketIOMiddleware = {
  (client: Socket, next: (err?: Error) => void)
}

export const WebSocketsMiddleware = (): SocketIOMiddleware => {
  return (client, next) => {
    try {
      WebSocketGuard.validateToken(client)
      next()
    } catch (error) {
      next(error)
    }
  }
}
