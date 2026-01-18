import { ArrayMinSize, IsArray, IsNotEmpty, IsString, Matches } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'
import { CreateScheduledMessageDto } from './create-scheduled-message.dto'

export class BulkScheduledMessagesDto extends CreateScheduledMessageDto {
  @ApiProperty({ description: 'Phone number of contacts in array' })
  @IsArray()
  @IsNotEmpty()
  @ArrayMinSize(1)
  @IsString({ each: true })
  // @IsPhoneNumber('US', { each:true, message: 'Invalid phone number' })
  @Matches(/^\+?1?\s?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/, {
    each: true,
    message: 'Phone number must be in a US or CA format',
  })
  phoneNumber: string[]
}
