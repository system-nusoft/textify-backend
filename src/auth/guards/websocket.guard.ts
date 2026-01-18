import { CanActivate, ExecutionContext, Logger } from '@nestjs/common'
import { verify } from 'jsonwebtoken'
import { Observable } from 'rxjs'
import { Socket } from 'socket.io'

export class WebSocketGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    if (context.getType() !== 'ws') {
      return true
    }

    const client: Socket = context.switchToWs().getClient()
    WebSocketGuard.validateToken(client)

    return true
  }

  static validateToken(client: Socket) {
    let authorization: any = client.handshake.headers.authorization
    // let { authorization } = client.handshake.headers
    if (!authorization) {
      authorization = client.handshake.query['Authorization']
      if (!authorization) {
        throw new Error('Authorization token is missing in header or query')
      }
    }
    const token: string = authorization.split(' ')[1]
    const payload = verify(token, process.env.JWT_SECRET)
    return payload
  }
}
