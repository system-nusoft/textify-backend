import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { ApiForbiddenResponse, ApiTags } from '@nestjs/swagger'
import { CreateStripeSubscriptionItemDto } from './dto/create-stripe-subscription-item.dto'
import { UpdateStripeSubscriptionItemDto } from './dto/update-stripe-subscription-item.dto'
import { StripeSubscriptionItemsService } from './stripe-subscription-items.service'

@ApiTags('Stripe-subscription-items')
@Controller('stripe-subscription-items')
export class StripeSubscriptionItemsController {
  constructor(
    private readonly stripeSubscriptionItemsService: StripeSubscriptionItemsService,
  ) {}

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async create(
  //   @Body() createStripeSubscriptionItemDto: CreateStripeSubscriptionItemDto,
  // ) {
  //   return await this.stripeSubscriptionItemsService.create(
  //     createStripeSubscriptionItemDto,
  //   )
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public findAll() {
  //   return this.stripeSubscriptionItemsService.findAll()
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findOne(@Param('id') id: string) {
  //   return await this.stripeSubscriptionItemsService.findOne(+id)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Patch(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async update(
  //   @Param('id') id: string,
  //   @Body() updateStripeSubscriptionItemDto: UpdateStripeSubscriptionItemDto,
  // ) {
  //   return await this.stripeSubscriptionItemsService.update(
  //     +id,
  //     updateStripeSubscriptionItemDto,
  //   )
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Delete(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async remove(@Param('id') id: string) {
  //   return await this.stripeSubscriptionItemsService.remove(+id)
  // }
}
