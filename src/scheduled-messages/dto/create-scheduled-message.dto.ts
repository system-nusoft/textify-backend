import { IsArray, IsDateString, IsNotEmpty, IsOptional, IsString } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateScheduledMessageDto {
  @ApiProperty({ description: 'Content of the Scheduled Message' })
  @IsString()
  @IsOptional()
  content: string = ''

  @ApiProperty({ description: 'Scheduled message date' })
  @IsNotEmpty()
  @IsDateString()
  scheduledTime: string

  @ApiProperty({ description: 'attachment links' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  fileLocations?: string[]
}
