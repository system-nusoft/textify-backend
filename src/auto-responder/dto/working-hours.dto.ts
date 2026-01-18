import {
  IsNotEmpty,
  IsString
} from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'

export class WorkingHoursDto {
  @ApiProperty({ description: 'Start time of working hours' })
  @IsNotEmpty()
  // @Transform(({ value }) => {
  //   if (value) {
  //     const date = new Date(value);
  //     // Get hours and minutes as they are sent from client
  //     const hours = date.getUTCHours();
  //     const minutes = date.getUTCMinutes();
  //     return `${hours}:${minutes}`;
  //   }
  // })
  @IsString()
  from: string

  @ApiProperty({ description: 'End time of working hours' })
  @IsNotEmpty()
  // @Transform(({ value }) => {
  //   if (value) {
  //     const date = new Date(value);
  //     // Get hours and minutes as they are sent from client
  //     const hours = date.getUTCHours();
  //     const minutes = date.getUTCMinutes();
  //     return `${hours}:${minutes}`;
  //   }
  // })
  @IsString()
  to: string
}