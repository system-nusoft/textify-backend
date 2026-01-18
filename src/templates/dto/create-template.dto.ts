import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'

export class CreateTemplateDto {
  @ApiProperty({ description: 'Title of template' })
  @IsString()
  @IsNotEmpty()
  title: string

  @ApiProperty({ description: 'Content of template' })
  @IsString()
  @IsNotEmpty()
  content: string

  @ApiPropertyOptional({ description: 'Response' })
  @IsOptional()
  @IsNumber()
  response: number
}
