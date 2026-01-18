import {
  IsDate,
  IsNotEmpty,
  IsString
} from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class CreateHolidaysDto {
  @ApiProperty({ description: 'Name of the holiday' })
  @IsString()
  @IsNotEmpty()
  name: string

  @ApiProperty({ description: 'Content of the holiday message' })
  @IsString()
  @IsNotEmpty()
  content: string

  @ApiProperty({ description: 'Start date of Holiday' })
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value) {
      const date = new Date(value);
      date.setHours(0, 0, 0, 0);
      const offset = date.getTimezoneOffset() * 60000;
      date.setTime(date.getTime() - offset); // adjust to local time
      return date;
    }
  })
  @IsDate()
  fromDate: Date

  @ApiProperty({ description: 'End date of Holiday' })
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value) {
      const date = new Date(value);
      date.setHours(23, 59, 59, 999);
      const offset = date.getTimezoneOffset() * 60000;
      date.setTime(date.getTime() - offset); // adjust to local time
      return date;
    }
  })
  @IsDate()
  toDate: Date
}