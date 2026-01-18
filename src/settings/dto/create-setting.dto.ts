import { ApiProperty } from '@nestjs/swagger'
import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'

export class CreateSettingDto {
  @ApiProperty({ description: 'User id' })
  @IsNumber()
  @IsOptional()
  userId?: number

  @ApiProperty({ description: 'Email notification' })
  @IsBoolean()
  @IsNotEmpty()
  emailNotification: boolean

  @ApiProperty({ description: 'Audio notification' })
  @IsBoolean()
  @IsNotEmpty()
  audioNotification: boolean

  @ApiProperty({ description: 'Primary Email' })
  @IsString()
  email: string

  @ApiProperty({ description: 'Additional Email' })
  @IsString()
  additionalEmail: string

  @ApiProperty({ description: 'Timezone' })
  @IsString()
  timeZone: string
}
