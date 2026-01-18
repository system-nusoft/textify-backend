import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsOptional, IsString } from 'class-validator'

export class SearchDto {
  @ApiPropertyOptional({ description: 'Global search' })
  @IsString()
  @IsOptional()
  search?: string
}
