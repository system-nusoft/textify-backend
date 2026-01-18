import { Status } from '@prisma/client'
import { Transform } from 'class-transformer'
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator'

export class CreateDidDto {
  @IsString()
  @IsNotEmpty()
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

  @IsNotEmpty()
  @IsEnum(Status)
  status: Status

  @IsOptional()
  @IsString()
  email: string

  // @ApiProperty({ description: 'TN' })
  // @IsString()
  // @IsNotEmpty()
  // tn: string

  // @ApiProperty({ description: 'Is external?' })
  // @IsOptional()
  // @IsBoolean()
  // external?: boolean

  // @ApiProperty({ description: 'Needs setup?' })
  // @IsNotEmpty()
  // @IsBoolean()
  // needsSetup: boolean

  // @ApiProperty({ description: 'Number Origin' })
  // @IsOptional()
  // @IsString()
  // numberOrigin?: string

  @IsOptional()
  @IsNumber()
  companyId: number
}
