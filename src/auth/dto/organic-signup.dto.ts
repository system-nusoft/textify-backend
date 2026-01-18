import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator'

export class OrganicSignupDto {
  @ApiProperty({ description: 'Company name' })
  @IsString()
  @IsNotEmpty()
  companyName: string

  @ApiProperty({ description: 'Password' })
  @IsNotEmpty()
  @IsString()
  @MinLength(4)
  password: string

  @ApiProperty({ description: 'Name' })
  @IsNotEmpty()
  @IsString()
  name: string

  @ApiProperty({ description: 'Email' })
  @IsString()
  @IsNotEmpty()
  email: string

  @ApiProperty({ description: 'Coupon Code' })
  @IsString()
  @IsOptional()
  couponCode: string

  @IsString()
  @IsOptional()
  @Transform(({ value }) => {
    // Check if the value starts with "+1" or "1" (US country code)
    if (value.startsWith('1')) {
      // Add "+" to the beginning of the phone number
      return '+' + value
    } else if (!value.startsWith('+1')) {
      // Add "+1" to the beginning of the phone number
      return '+1' + value
    }
    return value
  })
  did: string

  @ApiProperty({ description: 'External' })
  @IsNotEmpty()
  @IsBoolean()
  external: boolean

  @ApiProperty({ description: 'Number Origin' })
  @IsOptional()
  @IsString()
  numberOrigin: string

  @ApiProperty({ description: 'Card number' })
  @IsString()
  @IsNotEmpty()
  cardNumber: string

  @ApiProperty({ description: 'CVC' })
  @IsString()
  @IsNotEmpty()
  cvc: string

  @ApiProperty({ description: 'Expiry Month' })
  @IsString()
  @IsNotEmpty()
  expiryMonth: string

  @ApiProperty({ description: 'Expiry Year' })
  @IsString()
  @IsNotEmpty()
  expiryYear: string
}
