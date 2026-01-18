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
import { CreateStripePaymentIntentDto } from './dto/create-stripe-payment-intent.dto'
import { UpdateStripePaymentIntentDto } from './dto/update-stripe-payment-intent.dto'
import { StripePaymentIntentsService } from './stripe-payment-intents.service'

@ApiTags('Stripe-payment-intents')
@Controller('stripe-payment-intents')
export class StripePaymentIntentsController {
  constructor(
    private readonly stripePaymentIntentsService: StripePaymentIntentsService,
  ) {}

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async create(
  //   @Body() createStripePaymentIntentDto: CreateStripePaymentIntentDto,
  // ) {
  //   return await this.stripePaymentIntentsService.create(
  //     createStripePaymentIntentDto,
  //   )
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public findAll() {
  //   return this.stripePaymentIntentsService.findAll()
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findOne(@Param('id') id: string) {
  //   return await this.stripePaymentIntentsService.findOne(+id)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Patch(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async update(
  //   @Param('id') id: string,
  //   @Body() updateStripePaymentIntentDto: UpdateStripePaymentIntentDto,
  // ) {
  //   return await this.stripePaymentIntentsService.update(
  //     +id,
  //     updateStripePaymentIntentDto,
  //   )
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Delete(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async remove(@Param('id') id: string) {
  //   return await this.stripePaymentIntentsService.remove(+id)
  // }
}
