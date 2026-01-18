import { WebSocketMessageDto } from '../dtos'

export interface WebSocketsInterface {
  newMessage: (payload: WebSocketMessageDto) => void
}
