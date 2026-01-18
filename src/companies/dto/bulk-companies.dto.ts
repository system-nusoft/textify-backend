import { ArrayMinSize, IsArray } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class BulkCompaniesDto {
  @ApiProperty({ description: 'Multiple company Ids' })
  @IsArray()
  @ArrayMinSize(1)
  companyIds: number[]
}
