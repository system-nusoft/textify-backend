import {
  Controller,
} from '@nestjs/common'
import { ApiBearerAuth } from '@nestjs/swagger'
import { GroupsService } from './groups.service'

@ApiBearerAuth()
@Controller()
export class ContactsController {
  constructor(private readonly groupsService: GroupsService) {}

  // @ApiTags('Users')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(CONSTANTS.ENDPOINTS.USER + '/groups/:id/contacts')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findContactsByGroupId(
  //   @Req() request: Request,
  //   @Param('id') id: string,
  // ) {
  //   const user = (request as any).user
  //   return {
  //     data: await this.groupsService.findContactsByGroupId(+id),
  //   }
  // }

  // @ApiTags('Users')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/messages')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findMessagesByUserAndContactId(
  //   @Req() request: Request,
  //   @Param('id') id: string,
  //   @Query() paginationDto: PaginationDto,
  // ) {
  //   const user = (request as any).user
  //   // Checking if contact belongs to the user, if not then throw 404
  //   await this.contactsService.findContactByUserId(user.id, +id)
  //   return {
  //     data: await this.contactsService.findMessagesByContactId(
  //       +id,
  //       paginationDto,
  //     ),
  //   }
  // }

  // @ApiTags('Users')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Put(CONSTANTS.ENDPOINTS.USER + '/contacts/:id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async updateContact(
  //   @Req() request: Request,
  //   @Param('id') id: string,
  //   @Body() updateContactDto: UpdateContactDto,
  // ) {
  //   const user = (request as any).user
  //   // Checking if contact belongs to the user, if not then throw 404
  //   await this.contactsService.findContactByUserId(user.id, +id)
  //   return {
  //     data: await this.contactsService.updateContact(+id, updateContactDto),
  //   }
  // }

  // @ApiTags('Users')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Delete(CONSTANTS.ENDPOINTS.USER + '/contacts/:id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async deleteContact(@Req() request: Request, @Param('id') id: string) {
  //   const user = (request as any).user
  //   // Checking if contact belongs to the user, if not then throw 404
  //   await this.contactsService.findContactByUserId(user.id, +id)
  //   return {
  //     data: await this.contactsService.deleteContact(+id),
  //   }
  // }

  // @ApiTags('Users')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/messages')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async sendMessage(
  //   @Req() request: Request,
  //   @Param('id') id: string,
  //   @Query() didIdDto: DidIdDto,
  //   @Body() createMessageDto: CreateMessageDto,
  // ) {
  //   const user = (request as any).user
  //   return {
  //     data: await this.contactsService.sendMessage(
  //       user.id,
  //       +id,
  //       didIdDto,
  //       createMessageDto,
  //     ),
  //   }
  // }

  // @ApiTags('Users')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/bulk-messages')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async sendBulkMessage(
  //   @Req() request: Request,
  //   @Query() didIdDto: DidIdDto,
  //   @Body() bulkMessageDto: BulkMessageDto,
  // ) {
  //   const user = (request as any).user
  //   return {
  //     data: await this.contactsService.sendBulkMessage(
  //       user,
  //       didIdDto,
  //       bulkMessageDto,
  //     ),
  //   }
  // }

  // @ApiTags('Voip')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post('voip/receive-sms')
  // @HttpCode(HttpStatus.OK)
  // async receiveVoipSMS(@Body() receiveSmsDto: ReceiveSmsDto) {
  //   return {
  //     data: await this.contactsService.receiveVoipSMS(receiveSmsDto),
  //   }
  // }

  // @ApiTags('Users')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Delete(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/messages')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async deleteMessage(@Req() request: Request, @Param('id') id: string) {
  //   const user = (request as any).user
  //   // Checking if contact belongs to the user, if not then throw 404
  //   await this.contactsService.findContactByUserId(user.id, +id)
  //   return {
  //     data: await this.contactsService.deleteMessage(+id),
  //   }
  // }

  // @ApiTags('Notes')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/' + CONSTANTS.ENDPOINTS.NOTES)
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async createNote(
  //   @Param('id') id: string,
  //   @Body() createNotesDto: CreateNoteDto,
  // ) {
  //   return await this.notesService.create(+id, createNotesDto)
  // }

  // @ApiTags('Notes')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/' + CONSTANTS.ENDPOINTS.NOTES)
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findNotesByContactId(@Param('id') id: string) {
  //   return {
  //     data: await this.notesService.findByContact(+id),
  //   }
  // }

  // @ApiTags('Scheduled-Messages')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/' + 'scheduled-messages')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async createScheduledMessage(
  //   @Param('id') id: string,
  //   @Body() createScheduledMessageDto: CreateScheduledMessageDto,
  // ) {
  //   return await this.scheduledMessagesService.create(
  //     +id,
  //     createScheduledMessageDto,
  //   )
  // }

  // @ApiTags('Scheduled-Messages')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/' + 'scheduled-messages')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findScheduledMessagesByContactId(@Param('id') id: string) {
  //   return {
  //     data: await this.scheduledMessagesService.findByContact(+id),
  //   }
  // }
}
