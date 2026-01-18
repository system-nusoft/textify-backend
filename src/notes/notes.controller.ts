import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  UseGuards,
  Req,
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { NotesService } from './notes.service'
import { CONSTANTS } from '../app.constants'
import { UpdateNoteDto } from './dto/update-note.dto'
import { Request } from 'express'

@ApiBearerAuth()
@ApiTags('Notes')
@Controller(CONSTANTS.ENDPOINTS.USER)
export class NotesController {
  constructor(private readonly notesService: NotesService) { }

  @ApiTags('Notes')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete(CONSTANTS.ENDPOINTS.NOTES + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async remove(@Req() request: Request, @Param('id') id: string) {
    const user = (request as any).user
    // Checking if contact belongs to the user's Did, if not then throw 404
    await this.notesService.findContactByNotesIdAndUsersDid(+id, user.id)
    return {
      data: await this.notesService.remove(+id),
    }
  }

  @ApiTags('Notes')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put(CONSTANTS.ENDPOINTS.NOTES + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async updateNote(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() updateNoteDto: UpdateNoteDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user's Did, if not then throw 404
    await this.notesService.findContactByNotesIdAndUsersDid(+id, user.id)
    return {
      data: await this.notesService.update(+id, updateNoteDto),
    }
  }
}
