import { PaginationDto } from 'src/common'
import { DownloadAsDto } from './download-as.dto'
import { DateRangeDto } from './date-range.dto'
import { ApiPropertyOptional, IntersectionType, PartialType } from '@nestjs/swagger'
import { SORT_BY } from '../enum/sort-by.enum'
import { IsEnum, IsOptional } from 'class-validator'

// Create a type that makes properties of PaginationDto optional
export class OptionalPaginationDto extends PartialType(PaginationDto) {}

export class ExportReportDto extends IntersectionType(
  OptionalPaginationDto,
  DateRangeDto,
  DownloadAsDto,
) {
  @ApiPropertyOptional({ description: 'Sort by Inbound/Outbound' })
  @IsEnum(SORT_BY)
  @IsOptional()
  sortBy?: SORT_BY
}
