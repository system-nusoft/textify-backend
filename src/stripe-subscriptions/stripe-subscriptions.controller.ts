import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Headers,
  BadRequestException,
} from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { StripeSubscriptionsService } from './stripe-subscriptions.service'
import RequestWithRawBody from '../stripe/raw-body-request.interface'

@ApiTags('Stripe-subscriptions')
@Controller('stripe-subscriptions')
export class StripeSubscriptionsController {
  constructor(
    private readonly stripeSubscriptionsService: StripeSubscriptionsService,
  ) {}

  @Post('webhook')
  // @Roles(ROLE.SUPERADMIN_FULL, ROLE.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  public async stripeWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() request: RequestWithRawBody
  ) {
    console.log('stripeWebhook')
    if (!signature) {
      throw new BadRequestException('Missing stripe signature header');
    }
 
    return {
      data: await this.stripeSubscriptionsService.stripeWebhook(signature, request.rawBody),
    }
  }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Post()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async create(
  //   @Body() createStripeSubscriptionDto: CreateStripeSubscriptionDto,
  // ) {
  //   return this.stripeSubscriptionsService.create(createStripeSubscriptionDto)
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get()
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public findAll() {
  //   return this.stripeSubscriptionsService.findAll()
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get('status')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // getStatus() {
  //   return 'Get Status'
  // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Get(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async findOne(@Param('id') id: string) {
  //   return this.stripeSubscriptionsService.findOne(+id)
  // }

  // // @Patch(':id')
  // // public async update(
  // //   @Param('id') id: string,
  // //   @Body() updateStripeSubscriptionDto: UpdateStripeSubscriptionDto,
  // // ) {
  // //   return this.stripeSubscriptionsService.update(
  // //     +id,
  // //     updateStripeSubscriptionDto,
  // //   );
  // // }

  // @ApiForbiddenResponse({ description: 'Access denied' })
  // @Delete(':id')
  // @UseGuards(AuthGuard('jwt'))
  // @HttpCode(HttpStatus.OK)
  // public async remove(@Param('id') id: string) {
  //   return this.stripeSubscriptionsService.remove(+id)
  // }
}
