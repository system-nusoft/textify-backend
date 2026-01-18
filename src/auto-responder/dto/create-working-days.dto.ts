import {
  ArrayNotEmpty,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested
} from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { WorkingHoursDto } from './working-hours.dto'
import { WEEKDAYS } from '../enum/weekdays.enum'

export class CreateWorkingDaysDto {
  @ApiProperty({ description: 'Array of numbers representing the weekdays' })
  @IsEnum(WEEKDAYS, { each: true })
  @IsNotEmpty()
  @ArrayNotEmpty()
  weekdays: number[]

  @ApiProperty({ description: 'Content of the weekday message' })
  @IsString()
  @IsNotEmpty()
  content: string

  @ApiPropertyOptional({ description: '24 hours flag' })
  @IsBoolean()
  @IsOptional()
  twentyFourHours: boolean

  @ValidateNested({ each: true })
  @Type(() => WorkingHoursDto)
  workingHours: WorkingHoursDto[]
}