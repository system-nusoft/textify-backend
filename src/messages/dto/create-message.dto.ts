import { ApiProperty } from '@nestjs/swagger'
import { IsString, IsNumber, IsArray, IsOptional } from 'class-validator'

export class CreateMessageDto {
  @ApiProperty({ description: 'Content of the message' })
  @IsString()
  @IsOptional()
  content: string = ''

  @ApiProperty({ description: 'Units' })
  @IsNumber()
  @IsOptional()
  units: number = 0

  userId?: number
  contactId?: number
  companyId?: number
  didId?: number
  autoresponded: boolean
  groupId?: number
  readAt?: Date

  @ApiProperty({ description: 'attachment links' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  fileLocations?: string[]
}
