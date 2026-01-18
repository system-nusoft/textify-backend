import { ApiProperty } from '@nestjs/swagger'
import { IsBoolean, IsOptional, IsString } from 'class-validator'

export class SettingDto {
  @ApiProperty({ description: 'Email notification' })
  @IsBoolean()
  @IsOptional()
  emailNotification: boolean

  @ApiProperty({ description: 'Audio notification' })
  @IsBoolean()
  @IsOptional()
  audioNotification: boolean

  @ApiProperty({ description: 'Push notification' })
  @IsBoolean()
  @IsOptional()
  pushNotification: boolean

  @ApiProperty({ description: 'Vibration notification' })
  @IsBoolean()
  @IsOptional()
  vibrateNotification: boolean

  @ApiProperty({ description: 'Primary Email' })
  @IsOptional()
  @IsString()
  email: string

  @ApiProperty({ description: 'Additional Email' })
  @IsOptional()
  additionalEmail: string

  @ApiProperty({ description: 'Timezone' })
  @IsOptional()
  timeZone: string
}
