import { ArrayMinSize, IsArray } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class BulkContactDto {
  @ApiProperty({ description: 'Multiple contact Ids' })
  @IsArray()
  @ArrayMinSize(1)
  contactId: number[]
}
