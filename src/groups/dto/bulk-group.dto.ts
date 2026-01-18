import { ArrayMinSize, IsArray } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class BulkGroupDto {
  @ApiProperty({ description: 'Multiple group Ids' })
  @IsArray()
  @ArrayMinSize(1)
  groupId: number[]
}
