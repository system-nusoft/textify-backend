import {
  Controller,
} from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { MessagesService } from './messages.service'

@ApiBearerAuth()
@ApiTags('Messages')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async create(@Body() createMessageDto: CreateMessageDto) {
  //   return await this.messagesService.create(createMessageDto)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get('user')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async getConversationsByUserId(@Query() query: { userId: string }) {
  //   console.log('getConversationsByUserId: ', +query.userId)
  //   return await this.messagesService.getConversationsByUserId(+query.userId)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get('conversations')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async getConversationsByContactId(
  //   @Query() query: { contactId: string },
  // ) {
  //   console.log('getConversationsByContactId: ', +query.contactId)
  //   return await this.messagesService.getConversationsByContactId(
  //     +query.contactId,
  //   )
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public findAll() {
  //   return this.messagesService.findAll()
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findOne(@Param('id') id: string) {
  //   return await this.messagesService.findOne(+id)
  // }
}
