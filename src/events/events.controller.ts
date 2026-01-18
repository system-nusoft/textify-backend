import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  UseGuards,
  Req
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiBearerAuth, ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { CONSTANTS } from '../app.constants'
import { EventsService } from './events.service'
import { UpdateEventDto } from './dto/update-event.dto'
import { Request } from 'express'

@ApiBearerAuth()
@ApiTags('Events')
@Controller(CONSTANTS.ENDPOINTS.USER)
export class EventsController {
  constructor(private readonly eventsService: EventsService) { }

  @ApiTags('Events')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete('events/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async remove(@Req() request: Request, @Param('id') id: string) {
    const user = (request as any).user
    // Checking if contact belongs to the user's Did, if not then throw 404
    await this.eventsService.findContactByEventIdAndUsersDid(+id, user.id)
    return {
      data: await this.eventsService.remove(+id),
    }
  }

  @ApiTags('Events')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put('events/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async updateEvent(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() updateEventDto: UpdateEventDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the user's Did, if not then throw 404
    await this.eventsService.findContactByEventIdAndUsersDid(+id, user.id)
    return {
      data: await this.eventsService.update(+id, updateEventDto),
    }
  }
}
