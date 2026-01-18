import { CreateMessageDto } from '../../messages/dto'

export class SaveRecipientMessageEvent {
  senderPhoneNumber: string
  senderContactDidNumber: string
  createMessageDto: CreateMessageDto
  senderDid: number
  autoRespondedMessage: boolean

  constructor(
    senderPhoneNumber: string,
    senderContactDidNumber: string,
    createMessageDto: CreateMessageDto,
    senderDid: number = null,
    autoRespondedMessage: boolean = false,
  ) {
    this.senderPhoneNumber = senderPhoneNumber
    this.senderContactDidNumber = senderContactDidNumber
    this.createMessageDto = createMessageDto
    this.autoRespondedMessage = autoRespondedMessage
    this.senderDid = senderDid
  }
}
