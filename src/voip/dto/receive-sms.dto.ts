import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional } from 'class-validator'

export class ReceiveSmsDto {
  @ApiProperty({ description: 'Recipient number' })
  @IsNotEmpty()
  to: string

  @ApiProperty({ description: 'Sender number' })
  @IsNotEmpty()
  from: string

  @ApiProperty({ description: 'Message' })
  @IsOptional()
  text?: string

  @ApiProperty({ description: 'Message Type' })
  @IsNotEmpty()
  messageType: string

  @ApiProperty({ description: 'Auth token' })
  @IsNotEmpty()
  token: string

  @ApiPropertyOptional()
  @IsOptional()
  files?: Record<string, string>

  @ApiPropertyOptional()
  @IsOptional()
  uuid?: string
}
