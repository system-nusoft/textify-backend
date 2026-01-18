import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsString, IsNotEmpty, IsOptional } from 'class-validator'

export class CreateVoipDto {
  @ApiProperty({ description: 'Sender number' })
  @IsString()
  @IsNotEmpty()
  sender: string

  @ApiProperty({ description: 'Recipient number' })
  @IsString()
  @IsNotEmpty()
  recipient: string

  @ApiProperty({ description: 'Message' })
  @IsString()
  @IsNotEmpty()
  message: string

  @IsOptional()
  files?: object
}
