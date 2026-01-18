import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator'

export class CreateContactDto {
  @ApiProperty({ description: 'First name' })
  @IsString()
  @IsOptional()
  firstName: string

  @ApiProperty({ description: 'Last name' })
  @IsString()
  @IsOptional()
  lastName: string

  @ApiProperty({ description: 'Phone number of contact' })
  @IsString()
  @IsNotEmpty()
  // @IsPhoneNumber('US', { message: 'Invalid phone number' })
  @Matches(/^\+?1?\s?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/, {
    message: 'Phone number must be in a US or CA format',
  })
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
  phoneNumber: string

  @ApiPropertyOptional({ description: "Contact's company name" })
  @IsString()
  @IsOptional()
  companyName: string

  @ApiPropertyOptional({ description: "Contact's inbound block flag" })
  @IsBoolean()
  @IsOptional()
  isBlocked: boolean

  @ApiPropertyOptional({ description: "Contact's email" })
  @IsString()
  @IsOptional()
  @IsEmail(
    {},
    {
      message: 'Please provide a valid email address',
    },
  )
  email: string
}
