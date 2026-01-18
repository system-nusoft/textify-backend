import {
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min
} from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { Frequency } from '@prisma/client'

export class CreateEventDto {
  @ApiProperty({ description: 'Title of the event' })
  @IsString()
  @IsNotEmpty()
  title: string

  @ApiProperty({ description: 'Content of the event' })
  @IsString()
  @IsOptional()
  content: string = ''

  @ApiProperty({ description: 'day of the event' })
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  @Max(31)
  day: number

  @ApiProperty({ description: 'month of the event' })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(12)
  month: number

  @ApiProperty({ description: 'Scheduled time of the event' })
  @IsOptional()
  @Transform(({ value }) => value && new Date(value))
  @IsDate()
  time?: Date

  @ApiProperty({ description: 'Frequency of the event' })
  @IsNotEmpty()
  @IsEnum(Frequency)
  frequency: Frequency

  @ApiProperty({ description: 'attachment links' })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  fileLocations?: string[]
}