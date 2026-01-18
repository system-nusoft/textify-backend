import { CompanyCategory, Status } from '@prisma/client'
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator'
import { PartialType } from '@nestjs/swagger'
import { CreateUserDto } from '../../users/dto/create-user.dto'

export class CreateCompanyDto extends PartialType(CreateUserDto) {
  @IsNotEmpty()
  @IsString()
  name: string

  // @ApiProperty({ description: 'Company email' })
  // @IsEmail()
  // @IsNotEmpty()
  // email: string

  // @ApiProperty({ description: 'User object' })
  // @IsNotEmpty()
  // user: SignupDto

  // @ApiProperty({ description: 'Is Active?' })
  // @IsBoolean()
  // isActive: boolean

  // @ApiProperty({ description: 'Autoresponder On?' })
  // @IsBoolean()
  // autoresponderOn: boolean

  // @ApiProperty({ description: 'Autoresponder Message' })
  // @IsString()
  // autoresponderMessage: string

  @IsNotEmpty()
  @IsString()
  timeZone: string

  @IsNotEmpty()
  @IsEnum(Status)
  status: Status

  @IsOptional()
  @IsEnum(CompanyCategory)
  category: CompanyCategory

  @IsString()
  @IsOptional()
  notes: string

  @IsNotEmpty()
  @IsBoolean()
  billedExternally: boolean

  // @ApiProperty({ description: 'Autoresponder Always On?' })
  // @IsBoolean()
  // autoresponderAlwaysOn: boolean

  @IsNotEmpty()
  @IsOptional()
  stripeProductId: number
}
