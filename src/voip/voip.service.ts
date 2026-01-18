import { Inject, Injectable, Logger } from '@nestjs/common'
import { Client } from 'nestjs-soap'
import { CreateVoipDto } from './dto/create-voip.dto'

@Injectable()
export class VoipService {
  private logger = new Logger(VoipService.name)
  constructor(@Inject('auditDIDs') private readonly soapClient: Client) {}

  async adapterVoipSendSMS(
    sender: string,
    recipient: string,
    message: string,
  ): Promise<string> {
    const createVoipDto: CreateVoipDto = {
      sender,
      recipient,
      message,
    }
    return await this.sendSMS(createVoipDto)
  }

  async sendSMS(createVoipDto: CreateVoipDto): Promise<string> {
    this.logger.log('sendSMS')
    let { recipient } = createVoipDto
    recipient = this._cleanPhoneNumber(recipient)
    this.logger.log('reci: ' + recipient)
    return new Promise(async (resolve, reject) => {
      const args = {
        login: process.env.VOIP_LOGIN,
        secret: process.env.VOIP_SECRET,
        sender: createVoipDto.sender,
        recipient: recipient,
        message: createVoipDto.message,
      }

      this.soapClient.SendSMS(args, (err, res) => {
        if (res) {
          resolve(res)
        } else {
          reject(err)
        }
      })
    })
  }

  async sendMMS(createVoipDto: CreateVoipDto): Promise<string> {
    this.logger.log('sendMMS')
    let { recipient } = createVoipDto
    recipient = this._cleanPhoneNumber(recipient)
    this.logger.log('reci: ' + recipient)
    return new Promise((resolve, reject) => {
      const args = {
        login: process.env.VOIP_LOGIN,
        secret: process.env.VOIP_SECRET,
        sender: createVoipDto.sender,
        recipient: recipient,
        message: createVoipDto.message,
        files: createVoipDto.files,
      }

      this.soapClient.SendMMS(args, (err, res) => {
        if (res) {
          resolve(res)
        } else {
          reject(err)
        }
      })
    })
  }

  private _cleanPhoneNumber(phoneNumber: string) {
    return phoneNumber.replace(/[^+\d]/g, '')
  }
}
