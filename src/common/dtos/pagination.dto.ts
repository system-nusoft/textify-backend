import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'

export class PaginationDto {
  @ApiProperty({
    minimum: 1,
    default: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  page: number = 1

  @ApiProperty({
    minimum: 1,
    maximum: 20,
    default: 10,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(20)
  @IsNotEmpty()
  limit: number = 10

  @ApiPropertyOptional({ description: 'Global search' })
  @IsString()
  @IsOptional()
  search?: string
}
