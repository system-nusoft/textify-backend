import { IsBooleanString, IsOptional } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class BackupDto {
  @ApiPropertyOptional({ description: 'Backup contacts/conversations before deletion' })
  @IsOptional()
  @IsBooleanString()
  backup: string
}
