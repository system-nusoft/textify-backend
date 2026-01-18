import { Injectable } from '@nestjs/common'

@Injectable()
export class AppService {
  constructor() {}
  getHello(): string {
    return 'Textify Backend API v2.0'
  }

  // private readonly stripeService: StripeService

  // getCustomers() {
  //   const customers = this.stripeService.stripe.customers.list()
  //   return customers;
  // }

  // getProducts() {
  //   const products = this.stripeService.stripe.products.list()
  //   return products
  // }

  // getSubscriptions() {
  //   const subscriptions = this.stripeService.stripe.subscriptions.list()
  //   return subscriptions
  // }
}
