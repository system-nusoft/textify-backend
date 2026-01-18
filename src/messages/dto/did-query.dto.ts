import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsString } from 'class-validator'

export class DidIdDto {
  @ApiProperty({ description: 'DID Id' })
  @IsString()
  @IsNotEmpty()
  didId: string
}
