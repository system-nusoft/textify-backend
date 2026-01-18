import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { CreateVoipDto } from './dto/create-voip.dto'
import { VoipService } from './voip.service'

@ApiBearerAuth()
@ApiTags('Voip')
@Controller('voip')
export class VoipController {
  constructor(private readonly voipService: VoipService) {}

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post('send-sms')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK) 
  // async sendSMS(@Body() createVoipDto: CreateVoipDto) {
  //   const msg = await this.voipService.sendSMS(createVoipDto)
  //   return msg
  // }
}
