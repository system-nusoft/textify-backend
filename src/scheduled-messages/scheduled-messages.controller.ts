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
import { CONSTANTS } from '../app.constants'
import { ScheduledMessagesService } from './scheduled-messages.service'
import { UpdateScheduledMessageDto } from './dto'
import { Request } from 'express'

@ApiBearerAuth()
@ApiTags('Scheduled-Messages')
@Controller(CONSTANTS.ENDPOINTS.USER)
export class ScheduledMessagesController {
  constructor(
    private readonly scheduledMessagesService: ScheduledMessagesService,
  ) {}

  @ApiTags('Scheduled-Messages')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Delete('scheduled-messages' + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async remove(@Req() request: Request, @Param('id') id: string) {
    const user = (request as any).user
    // Checking if contact belongs to the users Did, if not then throw 404
    await this.scheduledMessagesService.findContactByScheduledMessageIdAndUsersDid(+id, user.id)
    return {
      data: await this.scheduledMessagesService.remove(+id),
    }
  }

  @ApiTags('Scheduled-Messages')
  @ApiForbiddenResponse({ description: 'Access denied' })
  @Put('scheduled-messages' + '/:id')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  public async updateScheduledMessage(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() updateScheduledMessageDto: UpdateScheduledMessageDto,
  ) {
    const user = (request as any).user
    // Checking if contact belongs to the users Did, if not then throw 404
    await this.scheduledMessagesService.findContactByScheduledMessageIdAndUsersDid(+id, user.id)
    return {
      data: await this.scheduledMessagesService.update(
        +id,
        updateScheduledMessageDto,
      ),
    }
  }
}
