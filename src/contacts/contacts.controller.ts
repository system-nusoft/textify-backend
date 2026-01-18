import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  Res,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common'
import { Request } from 'express'
import { ContactsService } from './contacts.service'
import { UpdateContactDto } from './dto/update-contact.dto'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { PaginationDto } from '../common'
import { BulkMessageDto, CreateMessageDto, DidIdDto } from '../messages'
import { ReceiveSmsDto } from '../voip'
import { CreateEventDto } from '../events/dto/create-event.dto'
import { CreateNoteDto } from '../notes/dto/create-note.dto'
import {
  CreateScheduledMessageDto,
  BulkScheduledMessagesDto,
} from '../scheduled-messages/dto'
import { BackupDto, BulkContactDto } from './dto'
import { FilesInterceptor } from '@nestjs/platform-express'
import { FileData } from './models/file-data.model'
import { Response } from 'express'
import { DateFilterDto } from './dto/date-filter.dto'
import { FileExtensionValidator } from './middleware/file-extensions.validator'
import { CONSTANTS } from '../app.constants'

@ApiBearerAuth()
@Controller()
export class ContactsController {
  constructor(
    private readonly contactsService: ContactsService,
    private readonly fileExtensionValidator: FileExtensionValidator,
  ) {}

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async create(@Body() createContactDto: CreateContactDto) {
  //   return await this.contactsService.create(createContactDto)
  // }

  // @ApiTags('Contacts')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get('contacts')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public findAll() {
  //   console.log('findAll')
  //   return this.contactsService.findAll()
  // }

  // @ApiTags('Contacts')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get('contacts/:id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findOne(@Param('id') id: string) {
  //   console.log('findOne contactId: ', id)
  //   return await this.contactsService.findOne(+id)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Patch(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async update(
  //   @Param('id') id: string,
  //   @Body() updateContactDto: UpdateContactDto,
  // ) {
  //   return await this.contactsService.update(+id, updateContactDto)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Delete(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async remove(@Param('id') id: string) {
  //   return await this.contactsService.remove(+id)
  // }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/contacts/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async findContactByUserId(
    @Req() request: Request,
    @Param('id') id: string,
  ) {
    const user = (request as any).user
    return {
      data: await this.contactsService.findContactByUsersDid(user.id, +id),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/messages')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async findMessagesByUserAndContactId(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user, if not then throw 404
    await this.contactsService.findContactByUsersDid(user.id, +id)
    return {
      data: await this.contactsService.findMessagesByContactId(
        +id,
        paginationDto,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put(CONSTANTS.ENDPOINTS.USER + '/contacts/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async updateContact(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() updateContactDto: UpdateContactDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user, if not then throw 404
    await this.contactsService.findContactByUsersDid(user.id, +id)
    return {
      data: await this.contactsService.updateContact(+id, updateContactDto),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete(CONSTANTS.ENDPOINTS.USER + '/contacts/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async deleteContact(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() backupDto: BackupDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.contactsService.deleteContact(
        user,
        +id,
        backupDto.backup,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/messages')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async sendMessage(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() didIdDto: DidIdDto,
    @Body() createMessageDto: CreateMessageDto,
  ) {
    const user = (request as any).user
    const sendMessage = await this.contactsService.sendMessage(
      user.id,
      +id,
      didIdDto,
      createMessageDto,
    )
    if (!sendMessage || sendMessage?.error) {
      const errorMessage = sendMessage?.error?.message
      let error =
        errorMessage && errorMessage.includes(CONSTANTS.ERROR_SENDING_MESSAGE)
          ? errorMessage
          : CONSTANTS.ERROR_SENDING_MESSAGE
      throw new BadRequestException(error)
    } else {
      sendMessage['username'] = user.username || user.name
      return {
        data: sendMessage,
      }
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/bulk-messages')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async sendBulkMessage(
    @Req() request: Request,
    @Query() didIdDto: DidIdDto,
    @Body() bulkMessageDto: BulkMessageDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.contactsService.sendBulkMessage(
        user,
        didIdDto,
        bulkMessageDto,
      ),
    }
  }

  @ApiTags('Voip')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post('voip/receive-sms')
  @HttpCode(HttpStatus.OK)
  async receiveVoipSMS(@Body() receiveSmsDto: ReceiveSmsDto) {
    return {
      data: await this.contactsService.receiveVoipSMS(receiveSmsDto),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/messages')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async deleteMessage(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() backupDto: BackupDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.contactsService.deleteMessagesByContacts(
        user,
        [+id],
        backupDto.backup,
      ),
    }
  }

  @ApiTags('Notes')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/' + CONSTANTS.ENDPOINTS.NOTES)
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async createNote(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() createNotesDto: CreateNoteDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user, if not then throw 404
    await this.contactsService.findContactByUsersDid(user.id, +id)
    return await this.contactsService.createNotesByContactId(
      +id,
      createNotesDto,
    )
  }

  @ApiTags('Notes')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/' + CONSTANTS.ENDPOINTS.NOTES)
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async findNotesByContactId(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user, if not then throw 404
    await this.contactsService.findContactByUsersDid(user.id, +id)
    return {
      data: await this.contactsService.findNotesByContactId(+id, paginationDto),
    }
  }

  @ApiTags('Scheduled-Messages')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/' + 'scheduled-messages')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async createScheduledMessage(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() createScheduledMessageDto: CreateScheduledMessageDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user, if not then throw 404
    await this.contactsService.findContactByUsersDid(user.id, +id)
    return await this.contactsService.createScheduledMessagesByContactId(
      +id,
      createScheduledMessageDto,
    )
  }

  @ApiTags('Scheduled-Messages')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/' + 'scheduled-messages')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async findScheduledMessagesByContactId(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user, if not then throw 404
    await this.contactsService.findContactByUsersDid(user.id, +id)
    return {
      data: await this.contactsService.findScheduledMessagesByContactId(
        +id,
        paginationDto,
      ),
    }
  }

  @ApiTags('Scheduled-Messages')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/' + 'bulk-scheduled-messages')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async createBulkScheduledMessage(
    @Req() request: Request,
    @Query() didIdDto: DidIdDto,
    @Body() bulkScheduledMessagesDto: BulkScheduledMessagesDto,
  ) {
    const user = (request as any).user
    return await this.contactsService.createBulkScheduledMessages(
      user,
      didIdDto,
      bulkScheduledMessagesDto,
    )
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete(CONSTANTS.ENDPOINTS.USER + '/bulk/contacts')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async deleteBulkContacts(
    @Req() request: Request,
    @Body() bulkContactDto: BulkContactDto,
    @Query() backupDto: BackupDto,
  ) {
    const user = (request as any).user

    return {
      data: await this.contactsService.deleteMultipleContacts(
        user,
        bulkContactDto.contactId,
        backupDto.backup,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete(CONSTANTS.ENDPOINTS.USER + '/bulk-messages/contacts')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async deleteBulkMessages(
    @Req() request: Request,
    @Body() bulkContactDto: BulkContactDto,
    @Query() backupDto: BackupDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.contactsService.deleteMessagesByContacts(
        user,
        bulkContactDto.contactId,
        backupDto.backup,
      ),
    }
  }

  @UseInterceptors(FilesInterceptor('files'))
  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/upload-files')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async uploadFiles(
    @UploadedFiles()
    files: Express.Multer.File[],
  ) {
    const allowedExtensions = [
      '.jpg',
      '.jpeg',
      '.jpe',
      '.jif',
      '.jfif',
      '.jfi', // JPEG
      '.png', // Portable Network Graphics
      '.gif', // Graphics Interchange Format
      '.svg',
      '.svgz',
    ]
    const maxFileSize = 5 * 1024 * 1024 // 5 MB
    for (const file of files) {
      this.fileExtensionValidator.validateFileExtension(file, allowedExtensions)
      if (file.size > maxFileSize) {
        throw new BadRequestException('File above 5 MB is not allowed')
      }
    }
    const fileDataArray: FileData[] = []

    // Process uploaded files
    for (const file of files) {
      const fileData = new FileData(
        file.originalname,
        file.buffer,
        file.encoding,
        file.mimetype,
      )
      fileDataArray.push(fileData)
    }
    return {
      data: await this.contactsService.uploadFiles(fileDataArray),
    }
  }

  @ApiTags('Events')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/events')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async createEvent(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() createEventDto: CreateEventDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user, if not then throw 404
    await this.contactsService.findContactByUsersDid(user.id, +id)
    return await this.contactsService.createEventByContactId(
      +id,
      createEventDto,
    )
  }

  @ApiTags('Events')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/events')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async findEventsByContactId(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user, if not then throw 404
    await this.contactsService.findContactByUsersDid(user.id, +id)
    return {
      data: await this.contactsService.findEventsByContactId(
        +id,
        paginationDto,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/contacts/:id/messages/export')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async downloadConversationsCsv(
    @Res() res: Response,
    @Req() request: Request,
    @Param('id') id: string,
    @Query() dateFilterDto: DateFilterDto,
  ) {
    const user = (request as any).user
    try {
      return await this.contactsService.exportConversationsByContactId(
        res,
        user,
        +id,
        dateFilterDto.startDate,
        dateFilterDto.endDate,
      )
    } catch (error) {
      res.status(500).json({ error: 'Error exporting CSV' })
    }
  }
}
