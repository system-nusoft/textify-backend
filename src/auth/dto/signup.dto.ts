import { ApiProperty } from '@nestjs/swagger'
import { Status } from '@prisma/client'
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator'

export class SignupDto {
  @ApiProperty({ description: 'User name' })
  @IsString()
  @IsNotEmpty()
  username: string

  @ApiProperty({ description: 'Password' })
  @IsNotEmpty()
  @IsString()
  @MinLength(4)
  password: string

  @ApiProperty({ description: 'Name' })
  @IsNotEmpty()
  @IsString()
  name: string

  @ApiProperty({ description: 'Phone number' })
  @IsString()
  @IsOptional()
  phoneNumber: string

  @ApiProperty({ description: 'Email' })
  @IsString()
  @IsNotEmpty()
  email: string

  @ApiProperty({ description: 'Additional email' })
  @IsString()
  @IsOptional()
  additionalEmail: string

  @ApiProperty({ description: 'Status' })
  @IsNotEmpty()
  @IsEnum(Status)
  status: Status

  @ApiProperty({ description: 'Role' })
  @IsNumber()
  @IsNotEmpty()
  roleId: number

  @ApiProperty({ description: 'Company' })
  @IsNumber()
  @IsOptional()
  companyId: number
}
