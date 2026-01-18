import { Status } from '@prisma/client'
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator'
import { CreateDidDto } from '../../dids/dto/create-did.dto'
import { Type } from 'class-transformer'

export class UserDto {
  @IsString()
  @IsNotEmpty()
  username: string

  @IsOptional()
  @IsString()
  @MinLength(4)
  password: string

  // @ApiProperty({
  //   description: 'Define whether user is admin',
  //   default: false,
  // })
  // @IsBoolean()
  // admin: boolean

  @IsNotEmpty()
  @IsString()
  name: string

  @IsNotEmpty()
  @IsEnum(Status)
  status: Status

  // @ApiProperty({ description: 'Phone number' })
  // @IsString()
  // phoneNumber: string

  // @ApiProperty({ description: 'Stripe product id' })
  // @IsString()
  // stripeProductId: string

  @IsNotEmpty()
  @IsString()
  email: string

  @IsOptional()
  @IsString()
  additionalEmail: string

  // @ApiProperty({ description: 'Stripe customer id' })
  // @IsString()
  // stripeCustomerId: string

  @IsNotEmpty()
  @IsNumber()
  roleId: number

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => CreateDidDto)
  dids: CreateDidDto[]

  @IsOptional()
  @IsNumber()
  companyId: number
}
