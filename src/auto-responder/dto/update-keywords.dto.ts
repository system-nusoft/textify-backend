import { PartialType } from '@nestjs/swagger'
import { CreateKeywordsDto } from './create-keywords.dto';

export class UpdateKeywordsDto extends PartialType(CreateKeywordsDto) {}