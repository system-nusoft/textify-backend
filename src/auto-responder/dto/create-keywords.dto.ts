import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString
} from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateKeywordsDto {
  @ApiProperty({ description: 'Name of the keyword' })
  @IsString()
  @IsNotEmpty()
  name: string

  @ApiProperty({ description: 'Content of the keyword message' })
  @IsString()
  @IsNotEmpty()
  content: string

  @ApiProperty({ description: 'Is Active?' })
  @IsBoolean()
  isActive: boolean

  @ApiProperty({ description: 'Keywords to verify' })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  keywordsArray: string[];
}