import { INestApplication, Injectable, OnModuleInit } from '@nestjs/common'
import { Prisma, PrismaClient } from '@prisma/client'

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    super({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'stdout', level: 'info' },
        { emit: 'stdout', level: 'warn' },
        { emit: 'stdout', level: 'error' },
      ],
      errorFormat: 'colorless',
    })
  }
  async onModuleInit() {
    await this.$connect()
    this.$use(this.updateMiddleware)
    this.$use(this.softDeleteMiddleware)
    this.$use(this.findMiddleware)
    this.$use(this.countMiddleware)
  }

  softDeleteMiddleware: Prisma.Middleware = async (params, next) => {
    if (params.action == 'delete') {
      // Delete queries
      // Change action to an update
      params.action = 'update'
      params.args['data'] = { deletedAt: new Date() }
    }
    if (params.action == 'deleteMany') {
      // Delete many queries
      params.action = 'updateMany'
      if (params.args.data != undefined) {
        params.args.data['deletedAt'] = new Date()
      } else {
        params.args['data'] = { deletedAt: new Date() }
      }
    }
    return next(params)
  }

  findMiddleware: Prisma.Middleware = async (params, next) => {
    if (params.action === 'findUnique' || params.action === 'findFirst') {
      // Change to findFirst - you cannot filter
      // by anything except ID / unique with findUnique
      params.action = 'findFirst'
      // Add 'deletedAt' filter
      // ID filter maintained
      params.args.where['deletedAt'] = null
    }
    if (params.action === 'findMany') {
      // Find many queries
      if (params.args && params.args.where) {
        if (params.args.where.deletedAt == undefined) {
          params.args.where['deletedAt'] = null
        }
      } else {
        if (!params.args) {
          params['args'] = {}
        }
        params.args['where'] = { deletedAt: null }
      }
    }
    return next(params)
  }

  countMiddleware: Prisma.Middleware = async (params, next) => {
    if (params.action === 'count') {
      // Find many queries
      if (params.args && params.args.where) {
        if (params.args.where.deletedAt == undefined) {
          params.args.where['deletedAt'] = null
        }
      } else {
        // params['args'] = {}
        params.args['where'] = { deletedAt: null }
      }
    }
    return next(params)
  }

  updateMiddleware: Prisma.Middleware = async (params, next) => {
    
    // if (params.action == 'updateMany') {
    //   if (params.args.where != undefined) {
    //     params.args.where['deletedAt'] = null
    //   } else {
    //     params.args['where'] = { deletedAt: null }
    //   }
    // }

    if (params.action == 'update') {
      if (params.args.data != undefined) {
        params.args.data['updatedAt'] = new Date()
      }
    }
    if (params.action == 'updateMany') {
      if (params.args.data != undefined) {
        params.args.data['updatedAt'] = new Date()
      }
      if (params.args.where != undefined) {
        params.args.where['deletedAt'] = null
      } else {
        params.args['where'] = { deletedAt: null }
      }
    }
    return next(params)
  }

  async enableShutdownHooks(app: INestApplication) {
    this.$on('beforeExit', async () => {
      await app.close()
    })
  }
}
