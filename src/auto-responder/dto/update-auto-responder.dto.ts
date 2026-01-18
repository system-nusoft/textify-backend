import {
  IsBoolean,
  IsNotEmpty
} from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class UpdateAutoResponderDto {
  @ApiProperty({ description: 'Auto Responder Toggle' })
  @IsBoolean()
  @IsNotEmpty()
  autoResponder: boolean

  @ApiProperty({ description: 'Auto Respond Once Per Contact Toggle' })
  @IsBoolean()
  @IsNotEmpty()
  autoRespondOncePerContact: boolean
}