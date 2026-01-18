import {
  IsNotEmpty,
  IsOptional,
  IsString
} from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateNoteDto {
  @ApiProperty({ description: 'Title of the note' })
  @IsString()
  @IsOptional()
  title: string

  @ApiProperty({ description: 'Content of the note' })
  @IsString()
  @IsNotEmpty()
  content: string
}
