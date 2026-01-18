import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  HttpStatus,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  Post,
  Put,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { DidsService } from './dids.service'
import { UpdateDidDto } from './dto/update-did.dto'
import { PaginationAndUnreadDto, PaginationDto } from '../common'
import { BackupDto, CreateContactDto } from '../contacts/dto'
import { Request } from 'express'
import { JwtAuthGuard, RolesGuard } from '../auth/guards'
import { Roles } from '../auth/decorators'
import { ROLE } from '../roles/enum'
import { CreateHolidaysDto } from 'src/auto-responder/dto/create-holidays.dto'
import { CreateKeywordsDto } from 'src/auto-responder/dto/create-keywords.dto'
import { CreateWorkingDaysDto } from 'src/auto-responder/dto/create-working-days.dto'
import { FileInterceptor } from '@nestjs/platform-express'
import { FileUploadMiddleware } from '../middleware/file-upload.middleware'
import {
  AddGroupContactDto,
  BulkGroupDto,
  CreateGroupDto,
  UpdateGroupDto,
} from '../groups'
import { CreateMessageDto } from 'src/messages'
import { Response } from 'express'
import { DateFilterDto } from 'src/contacts/dto/date-filter.dto'
import { CONSTANTS } from '../app.constants'

@ApiBearerAuth()
@ApiForbiddenResponse({ description: 'Access denied' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class DidsController {
  constructor(private readonly didsService: DidsService) {}

  @ApiTags('Dids')
  @Get(CONSTANTS.ENDPOINTS.DID + '/:id')
  @HttpCode(HttpStatus.OK)
  public async findOne(@Param('id') id: string) {
    return {
      data: await this.didsService.findOne(+id),
    }
  }

  @ApiTags('Dids')
  @Put(CONSTANTS.ENDPOINTS.DID + '/:id')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async update(
    @Param('id') id: string,
    @Body() updateDidDto: UpdateDidDto,
  ) {
    return { data: await this.didsService.update(+id, updateDidDto) }
  }

  @ApiTags('Dids')
  @Delete(CONSTANTS.ENDPOINTS.DID + '/:id')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async remove(@Param('id') id: string) {
    return { data: await this.didsService.remove(+id) }
  }

  @ApiTags('Dids')
  @Delete(CONSTANTS.ENDPOINTS.USER + '/:userId/' + CONSTANTS.ENDPOINTS.DID + '/:id')
  @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.OK)
  public async removeUserFromDid(@Param('userId') userId: string, @Param('id') id: string) {
    return { data: await this.didsService.removeUsersIdFromDidId(+userId, +id) }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids')
  @HttpCode(HttpStatus.OK)
  public async findDidsByUserId(@Req() request: Request) {
    const user = (request as any).user
    return { data: await this.didsService.findByUserId(user.id) }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id')
  @HttpCode(HttpStatus.OK)
  public async findDidsByUserAndDidId(
    @Req() request: Request,
    @Param('id') id: string,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.findByUserAndDidId(user.id, +id),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id/messages')
  @HttpCode(HttpStatus.OK)
  public async findMessagesByUserAndDidId(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() paginationAndUnreadDto: PaginationAndUnreadDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.findMessagesByUserAndDidId(
        user.id,
        +id,
        paginationAndUnreadDto,
      ),
    }
  }

  // @ApiTags('Users')
  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id/contacts')
  // @HttpCode(HttpStatus.OK)
  // public async findAllContactsByUserAndDidId(
  //   @Req() request: Request,
  //   @Param('id') id: string,
  //   @Query() paginationDto: PaginationDto,
  // ) {
  //   const user = (request as any).user
  //   return {
  //     data: await this.didsService.findAllContactsByUserAndDidId(
  //       user.id,
  //       +id,
  //       paginationDto,
  //     ),
  //   }
  // }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id/contacts')
  @HttpCode(HttpStatus.OK)
  public async findAllContactsByDidId(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() paginationDto: PaginationDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.findAllContactsByDidId(
        user.id,
        +id,
        paginationDto,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/contacts')
  @HttpCode(HttpStatus.OK)
  public async createContactByUserAndDidId(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() createContactDto: CreateContactDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.createContactByUserAndDidId(
        user,
        +id,
        createContactDto,
      ),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/holidays')
  @HttpCode(HttpStatus.OK)
  public async createHolidayByDidId(
    @Param('id') id: string,
    @Body() createHolidaysDto: CreateHolidaysDto,
  ) {
    return {
      data: await this.didsService.createHolidayByDid(+id, createHolidaysDto),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id/holidays')
  @HttpCode(HttpStatus.OK)
  public async findHolidaysByDidId(@Param('id') id: string) {
    return {
      data: await this.didsService.findHolidaysByDidId(+id),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/keywords')
  @HttpCode(HttpStatus.OK)
  public async createKeywordsByDidId(
    @Param('id') id: string,
    @Body() createKeywordsDto: CreateKeywordsDto,
  ) {
    return {
      data: await this.didsService.createKeywordsByDid(+id, createKeywordsDto),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id/keywords')
  @HttpCode(HttpStatus.OK)
  public async findKeywordsByDidId(@Param('id') id: string) {
    return {
      data: await this.didsService.findKeywordsByDidId(+id),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/working-days')
  @HttpCode(HttpStatus.OK)
  public async createWorkingDaysAndHoursByDidId(
    @Param('id') id: string,
    @Body() CreateWorkingDaysDto: CreateWorkingDaysDto,
  ) {
    return {
      data: await this.didsService.createWorkingDaysAndHoursByDid(
        +id,
        CreateWorkingDaysDto,
      ),
    }
  }

  @ApiTags('AutoResponder')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id/working-days')
  @HttpCode(HttpStatus.OK)
  public async findWorkingDaysAndHoursByDidId(@Param('id') id: string) {
    return {
      data: await this.didsService.findWorkingDaysAndHoursByDidId(+id),
    }
  }

  @UseInterceptors(FileInterceptor('file', FileUploadMiddleware))
  @ApiTags('Users')
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/contacts/import')
  @HttpCode(HttpStatus.OK)
  public async uploadContactsCsv(
    @Req() request: Request,
    @Param('id') id: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: 'text/csv' }),
        ],
      }),
    )
    file,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.validateAndUploadMultipleContacts(
        user,
        +id,
        file,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups')
  @HttpCode(HttpStatus.OK)
  public async createGroupByDidId(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() createGroupDto: CreateGroupDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.createGroupByDidId(
        user,
        +id,
        createGroupDto,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups')
  @HttpCode(HttpStatus.OK)
  public async findAllGroupsByDidId(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() paginationAndUnreadDto: PaginationAndUnreadDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.findAllGroupsByDidId(
        user.id,
        +id,
        paginationAndUnreadDto,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups/:groupId/contacts')
  @HttpCode(HttpStatus.OK)
  public async findAllContactsByGroupAndDidId(
    @Req() request: Request,
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.findAllContactsByGroupAndDidId(
        user.id,
        +id,
        +groupId,
        paginationDto,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups/:groupId/contacts')
  @HttpCode(HttpStatus.OK)
  public async addContactsByGroupAndDidId(
    @Req() request: Request,
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @Body() addGroupContactDto: AddGroupContactDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.addContactsByGroupAndDidId(
        user.id,
        +id,
        +groupId,
        addGroupContactDto,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put(CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups/:groupId')
  @HttpCode(HttpStatus.OK)
  public async updateGroupById(
    @Req() request: Request,
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @Body() updateGroupDto: UpdateGroupDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.updateGroupById(
        user.id,
        +id,
        +groupId,
        updateGroupDto,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups/:groupId/messages')
  @HttpCode(HttpStatus.OK)
  public async sendGroupMessageById(
    @Req() request: Request,
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @Body() createMessageDto: CreateMessageDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.sendGroupMessageById(
        user.id,
        +id,
        +groupId,
        createMessageDto,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Get(CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups/:groupId/messages')
  @HttpCode(HttpStatus.OK)
  public async getGroupMessagesById(
    @Req() request: Request,
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.getGroupMessagesById(
        user.id,
        +id,
        +groupId,
        paginationDto,
      ),
    }
  }

  @ApiTags('Users')
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/contacts/export')
  @HttpCode(HttpStatus.OK)
  public async downloadContactsCsv(
    @Res() res: Response,
    @Req() request: Request,
    @Param('id') id: string,
  ) {
    const user = (request as any).user
    try {
      return await this.didsService.exportContactsByDidId(
        user,
        res,
        +id,
      )
    } catch (error) {
      res.status(500).json({ error: 'Error exporting CSV' })
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete(
    CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups/:groupId/contacts/:contactId',
  )
  @HttpCode(HttpStatus.OK)
  public async deleteContactByGroupAndDidId(
    @Req() request: Request,
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @Param('contactId') contactId: string,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.deleteContactByGroupAndDidId(
        user.id,
        +id,
        +groupId,
        +contactId,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete(CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups/:groupId')
  @HttpCode(HttpStatus.OK)
  public async deleteGroupById(
    @Req() request: Request,
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @Query() backupDto: BackupDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.deleteGroupById(
        user,
        +id,
        +groupId,
        backupDto.backup,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete(CONSTANTS.ENDPOINTS.USER + '/dids/:id/bulk/groups')
  @HttpCode(HttpStatus.OK)
  public async deleteGroupsInBulk(
    @Req() request: Request,
    @Param('id') id: string,
    @Query() backupDto: BackupDto,
    @Body() bulkGroupDto: BulkGroupDto,
  ) {
    const user = (request as any).user
    return {
      data: await this.didsService.deleteGroupsInBulk(
        user,
        +id,
        bulkGroupDto,
        backupDto.backup,
      ),
    }
  }

  @ApiTags('Users')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Post(CONSTANTS.ENDPOINTS.USER + '/dids/:id/groups/:groupId/messages/export')
  @HttpCode(HttpStatus.OK)
  public async downloadConversationsCsv(
    @Res() res: Response,
    @Req() request: Request,
    @Param('id') id: string,
    @Param('groupId') groupId: string,
    @Query() dateFilterDto: DateFilterDto,
  ) {
    const user = (request as any).user
    try {
      return await this.didsService.exportConversationsByContactId(
        res,
        user,
        +id,
        +groupId,
        dateFilterDto.startDate,
        dateFilterDto.endDate
      )
    } catch (error) {
      res.status(500).json({ error: 'Error exporting CSV' })
    }
  }
}
