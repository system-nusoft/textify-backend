import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsDate, IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator'
import { ActionsEnum } from '../enum/actions.enum'

export class ActivityHistoryDto {
  @ApiProperty({ description: 'Label' })
  @IsString()
  @IsNotEmpty()
  label: string

  @ApiProperty({ description: 'Action' })
  @IsEnum(ActionsEnum)
  @IsNotEmpty()
  action: ActionsEnum

  @ApiPropertyOptional({ description: 'Date/Timestamp' })
  @IsDate()
  @IsNotEmpty()
  date: Date

  @ApiProperty({ description: 'Company' })
  @IsNumber()
  @IsNotEmpty()
  companyId: number

  constructor(
    label: string,
    action: ActionsEnum,
    date: Date,
    companyId: number,
  ) {
    this.label = label
    this.action = action
    this.date = date
    this.companyId = companyId
  }
}
