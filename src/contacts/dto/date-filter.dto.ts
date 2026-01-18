import { IsDateString, IsOptional } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class DateFilterDto {
  @ApiPropertyOptional({ description: 'Start date of conversations' })
  @IsOptional()
  @IsDateString()
  startDate: string

  @ApiPropertyOptional({ description: 'End date of conversations' })
  @IsOptional()
  @IsDateString()
  endDate: string
}
