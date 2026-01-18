import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsBooleanString, IsOptional } from 'class-validator'

export class TemplateQueryDto {
  @ApiPropertyOptional({ description: 'Is Clone' })
  @IsOptional()
  @IsBooleanString()
  clone: string
}
