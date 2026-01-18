import { PartialType } from '@nestjs/swagger'
import { CreateUsersDidsDto } from './create-users-dids.dto'

export class UpdateUsersDidsDto extends PartialType(CreateUsersDidsDto) {}
