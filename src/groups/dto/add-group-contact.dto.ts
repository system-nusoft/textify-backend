import { CreateGroupDto } from './create-group.dto'
import { PickType } from '@nestjs/swagger'

export class AddGroupContactDto extends PickType(CreateGroupDto, [
  'phoneNumber',
] as const) {}
