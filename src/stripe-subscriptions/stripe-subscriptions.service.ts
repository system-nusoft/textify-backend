import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import {
  Companies,
  Messages,
  Prisma,
  StripeSubscriptionItems,
  StripeSubscriptions,
  Users,
} from '@prisma/client'
import { CreateStripeSubscriptionDto } from './dto/create-stripe-subscription.dto'
import { StripeSubscriptionsRepository } from './repositories/stripe-subscriptions.repository'
import { PrismaService } from '../prisma'
import { stripeSubscriptionEnum } from 'src/stripe-subscriptions/enum/stripeSubscription.enum'
import { StripeService } from '../stripe/stripe.service'
import { CreateInvoiceDto, UpdateStripeSubscriptionDto } from './dto'
import { UpdateStripeSubscriptionItemDto } from 'src/stripe-subscription-items/dto/update-stripe-subscription-item.dto'
import { invoiceEnum } from './enum/invoice.enum'
import { EmailService } from '../notification/email.service'

@Injectable()
export class StripeSubscriptionsService {
  private logger = new Logger(StripeSubscriptionsService.name)
  constructor(
    private readonly repository: StripeSubscriptionsRepository,
    private readonly prismaService: PrismaService,
    private readonly stripeService: StripeService,
    private readonly emailService: EmailService,
  ) {}

  public async create(
    createStripeSubscriptionDto: CreateStripeSubscriptionDto,
  ): Promise<StripeSubscriptions> {
    return this.repository.create(createStripeSubscriptionDto)
  }

  public findAll() {
    return this.repository.findAll()
  }

  public async findOne(id: number): Promise<StripeSubscriptions> {
    return this.repository.findOne(id)
  }

  // update(id: number, updateStripeSubscriptionDto: UpdateStripeSubscriptionDto) {
  //   return `This action updates a #${id} stripeSubscription`;
  // }

  remove(id: number) {
    return this.repository.remove(id)
  }

  async isStripeCustomer(customer: Users) {
    if (customer) {
      const stripeCustomer = await this.stripeService.stripe.customers.retrieve(
        customer.stripeCustomerId,
        {
          expand: ['subscriptions'],
        },
      )
      if (stripeCustomer) {
        return stripeCustomer
      }
    }
    return null
  }

  async returnSubscribedCompany(companyId: number) {
    this.logger.log('returnSubscribedCompany')
    const company = await this.prismaService.companies.findFirst({
      where: {
        id: companyId,
      },
      include: {
        users: {
          // where: {
          //   NOT: {
          //     stripeCustomerId: null,
          //   },
          // },
          include: {
            StripeSubscriptions: {
              include: {
                stripeSubscriptionItems: true,
              },
            },
          },
        },
        stripeProducts: true,
      },
    })
    if (company) {
      // If the company is billed externally then no need to check stripe subscription
      if (company?.billedExternally) {
        return company
      }
      // One stripeCustomerId applies to all users of the company
      const stripeCustomerFound = company.users.find(
        u => u.stripeCustomerId !== null,
      )
      const isStripeCustomer: any = await this.isStripeCustomer(
        stripeCustomerFound,
      )
      if (isStripeCustomer) {
        if (
          isStripeCustomer.subscriptions &&
          isStripeCustomer.subscriptions.data.length > 0
        ) {
          this.logger.log(
            stripeCustomerFound.id +
              ` is a stripe customer with subscriptions!`,
          )
          const subscriptionData = isStripeCustomer.subscriptions.data
          for (let stripeData of subscriptionData) {
            for (let dbData of stripeCustomerFound.StripeSubscriptions) {
              if (stripeData.id === dbData.subscriptionId) {
                if (stripeData.status === 'active') {
                  // Subscription active and found
                  this.logger.log(
                    stripeCustomerFound.id + ` has an active subscription`,
                  )
                  if (dbData.status !== stripeSubscriptionEnum.ACTIVE) {
                    // Update subscription
                    await this._updateSubscriptionStatus(
                      stripeData.id,
                      stripeSubscriptionEnum.ACTIVE,
                    )
                  }
                  return company
                }
              }
            }
          }
        } else {
          this.logger.log(
            stripeCustomerFound.id +
              ` is a stripe customer but no subscriptions found!`,
          )
        }
        // const isSubscribed =
        //   await this.prismaService.stripeSubscriptions.findFirst({
        //     where: {
        //       status: stripeSubscriptionEnum.ACTIVE,
        //       userId: company.users[0].id,
        //     },
        //   })
        // if (isSubscribed) {
        //   return company
        // }
      }
    }
    return null
  }

  checkIfMessageLimitExceeded(company: Companies, message: Messages) {
    this.logger.log('checkIfMessageLimitExceeded')
    const { users } = company as any
    // If the user is billed externally then no need to check exceeding limit
    if (company?.billedExternally) {
      return false
    }
    if (users?.length > 0) {
      const user = users[0]
      if (user.StripeSubscriptions?.length > 0) {
        // const subscriptionItem =
        //   await this.prismaService.stripeSubscriptionItems.findFirst({
        //     where: {
        //       stripeSubscriptionId: user.StripeSubscriptions[0].id,
        //     },
        //   })
        if (user.StripeSubscriptions[0].stripeSubscriptionItems.length > 0) {
          const subscriptionItem =
            user.StripeSubscriptions[0].stripeSubscriptionItems[0]
          if (
            message.createdAt >= subscriptionItem?.currentPeriodStart &&
            message.createdAt <= subscriptionItem?.currentPeriodEnd
          ) {
            this._calculateCommulativeUsageCountByCompany(
              company,
              message,
              subscriptionItem,
            )
          }
        }
      }
    }
  }

  private async _calculateCommulativeUsageCountByCompany(
    company: Companies,
    message: Messages,
    subscriptionItem: StripeSubscriptionItems,
  ) {
    try {
      this.logger.log('calculateCommulativeUsageCountByCompany')
      const { currentPeriodStart, currentPeriodEnd } = subscriptionItem
      const periodStart = new Date(currentPeriodStart).toISOString()
      const periodEnd = new Date(currentPeriodEnd).toISOString()
      let query = `SELECT 
      SUM(CASE WHEN DATE(m.createdAt) >= '${periodStart}' AND DATE(m.createdAt) <= '${periodEnd}' THEN m.units ELSE 0 END) AS totalUnits
      FROM messages m
      LEFT JOIN companies c ON c.id = m.companyId 
      WHERE c.deletedAt IS NULL AND c.id IN (${company.id})`

      const result: any = await this.prismaService.$queryRaw(Prisma.raw(query))
      if (result.length > 0) {
        const totalUnits = result[0].totalUnits
        if (totalUnits > (company as any).stripeProducts?.messageThreshold) {
          await this.stripeService.stripe.subscriptionItems.createUsageRecord(
            subscriptionItem.stripeItemId,
            {
              quantity: message.units,
              timestamp: Math.ceil(message.createdAt.getTime() / 1000), // Convert to UNIX timestam
              action: 'set',
            },
          )
        }
      }
    } catch (error) {
      this.logger.error(`Failed to update usage record: `, error)
    }
  }

  async stripeWebhook(signature: string, rawBody: Buffer) {
    this.logger.log('stripeWebhook')
    let event
    try {
      event = await this.stripeService.constructEventFromPayload(
        signature,
        rawBody,
      )
    } catch (error) {
      throw new BadRequestException('Webhook error: ' + error.mesage)
    }
    switch (event.type) {
      case 'invoice.payment_succeeded':
        await this._sendPaymentSucceedEmail(event.data.object)
        await this._createInvoice(event.data.object)
        const subscriptionId = event.data.object?.subscription
        if (subscriptionId) {
          await this._updateSubscriptionStatus(
            subscriptionId,
            stripeSubscriptionEnum.ACTIVE,
          )
        }
        break
      case 'invoice.created':
        await this._createInvoice(event.data.object)
        break
      case 'customer.subscription.deleted':
        await this._updateSubscriptionStatus(
          event.data.object?.id,
          stripeSubscriptionEnum.CANCELED,
        )
        break
      case 'customer.subscription.updated':
        await this._updateSubscription(event.data.object)
        break
      case 'invoice.upcoming':
        await this._sendWeekUntilRenewalEmail(event.data.object?.customer)
        break
      default:
        console.log(`Unhandled event type ${event.type}`)
    }
  }

  private async _updateSubscriptionStatus(
    subscriptionId: string,
    status: stripeSubscriptionEnum,
  ) {
    const subscription = await this.repository.findBySubscriptionId(
      subscriptionId,
    )
    if (subscription) {
      // if (status === stripeSubscriptionEnum.ACTIVE && subscription.status !== stripeSubscriptionEnum.ACTIVE) {
      //   return
      // }

      // const user = await this.prismaService.users.findFirst({
      //   where: {
      //     stripeCustomerId: subscriptionObj.customer,
      //   },
      //   include: {
      //     UsersDids: {
      //       include: {
      //         dids: true
      //       },
      //       where: {
      //         dids: {
      //           status: 'ACTIVE'
      //         }
      //       }
      //     }
      //   }
      // })

      const updateSubscriptionDto = new UpdateStripeSubscriptionDto()
      updateSubscriptionDto.status = status
      return await this.repository.updateSubscription(
        subscription.id,
        updateSubscriptionDto,
      )
    }
  }

  private async _updateSubscription(subscriptionObj: any) {
    if (subscriptionObj.status === 'unpaid') {
      // Stripe do 5 attempts each 12 hours before marking a subscription as unpaid
      const subscription = await this._updateSubscriptionStatus(
        subscriptionObj.id,
        stripeSubscriptionEnum.ON_HOLD,
      )
      if (subscription) {
        const user = await this.repository.findUserByStripeCustomerId(
          subscriptionObj.customer,
        )
        if (user) {
          await this.emailService.sendMail(
            user.email,
            'Textify Account Disabled',
            { username: user.name || user.username },
            'account-disabled',
          )
        }
      } else {
        if (subscriptionObj.status === 'active') {
          await this._updateSubscriptionStatus(
            subscriptionObj.id,
            stripeSubscriptionEnum.ACTIVE,
          )
        }
        await this._resetUsage(subscriptionObj)
      }
    }
  }

  private async _resetUsage(subscriptionObj: any): Promise<void> {
    const subscription =
      await this.repository.getSubscriptionItemsBySubscriptionId(
        subscriptionObj.id,
      )

    if (subscription) {
      const usageItem = (subscription as any).stripeSubscriptionItems
      if (usageItem.length > 0) {
        const localItem = usageItem[0]
        const currentPeriodStart = new Date(
          subscriptionObj?.current_period_start * 1000,
        )
        const currentPeriodEnd = new Date(
          subscriptionObj?.current_period_end * 1000,
        )

        if (
          localItem.currentPeriodStart !== currentPeriodStart &&
          localItem.currentPeriodEnd !== currentPeriodEnd
        ) {
          const updateStripeSubscriptionItemDto =
            new UpdateStripeSubscriptionItemDto()
          updateStripeSubscriptionItemDto.messageUsage = 0
          updateStripeSubscriptionItemDto.currentPeriodStart =
            currentPeriodStart
          updateStripeSubscriptionItemDto.currentPeriodEnd = currentPeriodEnd
          await this.repository.updateStripeSubscriptionItem(
            localItem.id,
            updateStripeSubscriptionItemDto,
          )
        }
      }
    }
  }

  private async _createInvoice(invoice: any): Promise<void> {
    console.log(`CREATING INVOICE METHOD: ${invoice.id}`)
    const user = await this.repository.findUserByStripeCustomerId(
      invoice.customer,
    )

    if (user) {
      let invoiceExists = true
      let localInvoice: any =
        await this.repository.findInvoiceByStripeInvoiceId(invoice.id)
      if (!localInvoice) {
        invoiceExists = false
        localInvoice = new CreateInvoiceDto()
        localInvoice.stripeInvoiceId = invoice.id
      }

      localInvoice.userId = user.id
      localInvoice.periodStart = new Date(invoice.period_start * 1000) // Convert Unix timestamp to Date
      localInvoice.periodEnd = new Date(invoice.period_end * 1000) // Convert Unix timestamp to Date
      localInvoice.status = this._setStatus(invoice)
      localInvoice.pdfLink = invoice.invoice_pdf
      localInvoice.amountPaid = invoice.amount_paid
      localInvoice.amount = invoice.amount_due

      await this.repository.saveInvoice(localInvoice, invoiceExists)
    }
  }

  private _setStatus(invoice: any): number {
    if (invoice.status !== 'open') {
      switch (invoice.status) {
        case 'draft':
          return invoiceEnum.DRAFT
        case 'paid':
          return invoiceEnum.PAID
        case 'void':
          return invoiceEnum.VOID
        case 'uncollectible':
          return invoiceEnum.UNCOLLECTIBLE
      }
    } else {
      return invoice.attempted ? invoiceEnum.PAYMENT_FAILED : invoiceEnum.OPEN
    }
  }

  private async _sendWeekUntilRenewalEmail(customerId: string) {
    const user = await this.repository.findUserByStripeCustomerId(customerId)
    if (user) {
      await this.emailService.sendMail(
        user.email,
        'Week Until Textify Renewal',
        { username: user.name || user.username },
        'week-until-renewal',
      )
    }
  }

  private async _sendPaymentSucceedEmail(invoice: any) {
    if (invoice.period_end === invoice.period_start) {
      return
    }
    const user = await this.repository.findUserByStripeCustomerId(
      invoice.customer,
    )
    if (user) {
      await this.emailService.sendMail(
        user.email,
        'Subscription Successfully Renewed',
        { username: user.name || user.username },
        'subscription-renewal-success',
      )
    }
  }
}
