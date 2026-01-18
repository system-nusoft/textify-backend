import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsBooleanString, IsOptional } from 'class-validator'
import { PaginationDto } from './pagination.dto'

export class PaginationAndUnreadDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Fetch Unread messages' })
  @IsBooleanString()
  @IsOptional()
  unread?: string
}
