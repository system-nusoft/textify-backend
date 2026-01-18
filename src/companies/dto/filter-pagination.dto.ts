import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsBooleanString, IsOptional } from 'class-validator'
import { PaginationDto } from '../../common'

export class FilterPaginationDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBooleanString()
  activeOnly: string
}
