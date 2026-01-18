import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsEnum, IsOptional } from 'class-validator'
import { DOWNLOAD_AS } from '../enum/download-as.enum'

export class DownloadAsDto {
  @ApiPropertyOptional({ description: 'Download file as CSV/PDF' })
  @IsEnum(DOWNLOAD_AS)
  @IsOptional()
  downloadAs?: DOWNLOAD_AS
}
