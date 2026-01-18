import { CreateGroupDto } from './create-group.dto'
import { PickType } from '@nestjs/swagger'

export class UpdateGroupDto extends PickType(CreateGroupDto, [
  'name',
] as const) {}
