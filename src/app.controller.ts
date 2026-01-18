import { Controller, Get } from '@nestjs/common'
import { AppService } from './app.service'

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello()
  }

  // @Get('/customers')
  // getCustomers() {
  //   return this.appService.getCustomers()
  // }

  // @Get('/products')
  // getProducts() {
  //   return this.appService.getProducts()
  // }

  // @Get('/subscriptions')
  // getSubscriptions() {
  //   return this.appService.getSubscriptions()
  // }
}
