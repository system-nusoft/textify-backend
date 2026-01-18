import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import { CreateCompanyDto } from './dto/create-company.dto'
import { UsersService } from '../users/users.service'
import { PrismaService } from '../prisma/prisma.service'
import {
  DeletionResponseDto,
  MetaDto,
  PaginatedResponseDto,
  SearchDto,
} from '../common'
import { isNumberString } from 'class-validator'
import { UpdateCompanyDto } from './dto/update-company.dto'
import { Companies, CompanyCategory, Dids, Prisma, Users } from '@prisma/client'
import {
  ActivityHistoryService,
  ActionsEnum,
  ActivityHistoryDto,
} from '../activity-history'
import { FilterPaginationDto } from './dto/filter-pagination.dto'
import { Status } from '@prisma/client'
import { CreateUserDto } from '../users/dto/create-user.dto'
import { UserDto } from '../users/dto/user.dto'
import { RolesService } from '../roles/roles.service'
import { ROLE } from 'src/roles/enum'
import { CONSTANTS } from 'src/app.constants'

@Injectable()
export class CompaniesService {
  private logger = new Logger(CompaniesService.name)
  constructor(
    private readonly userService: UsersService,
    private readonly prismaService: PrismaService,
    private readonly rolesService: RolesService,
    private readonly activityHistoryService: ActivityHistoryService,
  ) {}

  async create(createCompanyDto: CreateCompanyDto) {
    try {
      const { users } = createCompanyDto
      delete createCompanyDto.users
      const company = await this.createCompany(createCompanyDto)
      if (users) {
        // Validate DTO
        await this._validateUsernamesAndDIDs(users)
        await this._validateRoles(users)
        users.forEach(user => {
          user.companyId = company.id
          Promise.resolve(this.userService.create(user))
        })
      }
      return {
        message: 'Successfully Created',
      }
    } catch (err) {
      this.logger.log('Error creating Company, Users and DIDs')
      this.logger.log(err)
      throw new BadRequestException(err.message)
    }
  }

  public async findAll(user: any, filterPaginationDto: FilterPaginationDto) {
    const { page, limit, search, activeOnly } = filterPaginationDto
    const skip = (page - 1) * limit
    let orArray = []
    let orderBy = {
      updatedAt: 'desc',
    }
    // Constitute query
    let query: any = {}

    if (search) {
      orArray.push(
        {
          id: isNumberString(search) ? +search : undefined,
        },
        {
          name: {
            contains: search,
          },
        },
        {
          users: {
            some: {
              OR: [
                {
                  username: {
                    contains: search,
                  },
                },
                {
                  name: {
                    contains: search,
                  },
                },
                {
                  email: {
                    contains: search,
                  },
                },
                {
                  additionalEmail: {
                    contains: search,
                  },
                },
                {
                  UsersDids: {
                    some: {
                      dids: {
                        OR: [
                          {
                            did: {
                              contains: search,
                            },
                          },
                        ],
                      },
                    },
                  },
                },
              ],
            },
          },
        },
      )
      query = {
        where: {
          OR: orArray,
        },
      }
    }

    if (activeOnly) {
      if (search) {
        query = {
          where: {
            status:
              activeOnly === 'true'
                ? {
                    in: [Status.ACTIVE, Status.PENDING],
                  }
                : Status.INACTIVE,
            OR: orArray,
          },
        }
      } else {
        query = {
          where: {
            status:
              activeOnly === 'true'
                ? {
                    in: [Status.ACTIVE, Status.PENDING],
                  }
                : Status.INACTIVE,
          },
        }
      }
    }

    const existingObj = query?.where
    if (user.jwtPayload?.role === ROLE.ADMIN) {
      query = {
        where: {
          id: user.companyId,
          ...existingObj,
        },
      }
    } else if (user.jwtPayload?.role === ROLE.SUPERADMIN_UNITE) {
      query = {
        where: {
          category: CompanyCategory.UNITE,
          ...existingObj,
        },
      }
    }

    const metaDto = new MetaDto()
    // Call for count
    metaDto.totalCount = await this.prismaService.companies.count(query)
    // Call for total pending count
    metaDto.totalPending = await this.prismaService.companies.count({
      where: {
        status: Status.PENDING,
      },
    })
    // Apply pagination to query
    query.skip = skip
    query.take = limit
    query.orderBy = orderBy
    query.include = {
      stripeProducts: {
        select: {
          id: true,
          stripeProductName: true,
          monthlyRate: true,
          initialSetup: true,
          messageRate: true,
          messageThreshold: true,
        },
      },
    }
    const companies = await this.prismaService.companies.findMany(query)
    metaDto.count = companies.length
    metaDto.page = filterPaginationDto.page
    metaDto.limit = filterPaginationDto.limit
    metaDto.totalPages = Math.ceil(metaDto.totalCount / limit)
    if (companies.length > 0) {
      await this.calculateCommulativeUsageCountByCompany(companies)
    }
    return new PaginatedResponseDto(companies, metaDto)
  }

  async findOne(id: number, filterPaginationDto: FilterPaginationDto) {
    const { search, activeOnly } = filterPaginationDto
    let nestedWhereObj = null
    let activeOnlyObj = null
    if (activeOnly) {
      if (activeOnly === 'true') {
        activeOnlyObj = {
          status: {
            in: [Status.ACTIVE, Status.PENDING],
          },
        }
      } else {
        activeOnlyObj = {
          status: {
            in: [Status.INACTIVE],
          },
        }
      }
    }
    nestedWhereObj = {
      where: {
        deletedAt: null,
        ...(activeOnly ? activeOnlyObj : undefined),
        ...(search ? this._searchCompany(search) : undefined),
      },
    }

    const company: any = await this.prismaService.companies.findUnique({
      where: {
        id,
      },
      include: {
        users: {
          include: {
            roles: true,
            UsersDids: {
              include: {
                dids: true,
              },
              where: {
                dids: {
                  deletedAt: null,
                },
              },
            },
          },
          ...(nestedWhereObj ? nestedWhereObj : ''),
        },
        stripeProducts: {
          select: {
            id: true,
            stripeProductName: true,
            monthlyRate: true,
            initialSetup: true,
            messageRate: true,
            messageThreshold: true,
          },
        },
      },
    })

    if (!company) {
      throw new NotFoundException('Company not found')
    }

    const transformedUsers = await Promise.all(
      company.users.map(async user => {
        // Extract 'UsersDids' from user
        const { UsersDids, password, ...restOfUser } = user

        // Create a new 'dids' array with the extracted 'dids' objects
        const dids = UsersDids.filter(
          userDid => userDid.deletedAt === null,
        ).map(userDid => userDid.dids)

        // calculation usage count per DID
        await this.calculateUsageCountByDID(user, dids)

        // Combine the 'restOfUser' and 'dids' to create the new user object
        const newUser = { ...restOfUser, dids }

        // calculation usage count per User
        await this.calculateUsageCountByUser(newUser)
        delete newUser.stripeProducts
        return newUser
      }),
    )

    await this.calculateUsageCountByCompany(company, transformedUsers)

    // Create the final transformed object
    const finalResult = { ...company, users: transformedUsers }
    return finalResult
  }

  public async update(
    id: number,
    updateCompanyDto: UpdateCompanyDto,
  ): Promise<Companies> {
    const company = await this.prismaService.companies.update({
      where: {
        id,
      },
      data: {
        ...updateCompanyDto,
      },
    })
    this.activityHistoryService.create(
      new ActivityHistoryDto(
        company.name,
        ActionsEnum.COMPANY_UPDATED,
        company.updatedAt,
        id,
      ),
    )
    return company
  }

  public async remove(id: number) {
    const company = await this.prismaService.companies.delete({
      where: {
        id,
      },
    })
    this.activityHistoryService.create(
      new ActivityHistoryDto(
        company.name,
        ActionsEnum.COMPANY_DELETED,
        new Date(),
        id,
      ),
    )
    await this.removeCompaniesData([id])
    return new DeletionResponseDto(id)
  }

  // public async getStatus(companyId: number): Promise<any> {
  //   const { id, isActive, billedExternally, dids, stripeSubscriptions } =
  //     await this.repository.getStatus(companyId)

  //   const company = {
  //     id,
  //     isActive,
  //     billedExternally,
  //     dids,
  //     stripeSubscriptions,
  //   }

  //   if (!company) {
  //     throw new NotFoundError(`Company id ${id} status not found`)
  //   }

  //   return company
  // }

  // public async getCompanyPlan(companyId: number): Promise<any> {
  //   const {
  //     id,
  //     name,
  //     isActive,
  //     billedExternally,
  //     stripeCustomerId,
  //     stripeProductId,
  //     stripeProducts,
  //     stripeSubscriptions,
  //   } = await this.repository.getCompanyPlan(companyId)

  //   const { messageThreshold, stripeProductName } = stripeProducts

  //   const { messageUsage, currentPeriodEnd } =
  //     stripeSubscriptions[0].stripeSubscriptionItems

  //   const companyPlan = {
  //     id,
  //     name,
  //     isActive,
  //     billedExternally,
  //     stripeCustomerId,
  //     stripeProductId,
  //     messageThreshold,
  //     stripeProductName,
  //     messageUsage,
  //     currentPeriodEnd,
  //   }

  //   return companyPlan
  // }

  async createCompany(company: any) {
    const companyCreated = await this.prismaService.companies.create({
      data: {
        ...company,
      },
    })
    this.activityHistoryService.create(
      new ActivityHistoryDto(
        companyCreated.name,
        ActionsEnum.COMPANY_CREATED,
        companyCreated.createdAt,
        companyCreated.id,
      ),
    )
    return companyCreated
  }

  async findCompany(id: number) {
    const company = await this.prismaService.companies.findUnique({
      where: {
        id,
      },
    })
    if (!company) {
      throw new NotFoundException('Company not found')
    }
    return company
  }

  async getActivityHistory(id: number) {
    await this.findCompany(id)
    return await this.activityHistoryService.getActivityHistoryByCompanyId(id)
  }

  private async _validateUsernamesAndDIDs(users: UserDto[]) {
    const usernames = users.map(user => user.username)
    await this.userService.validateUsernamesAvailability(usernames)
    const emails = users.map(user => user.email)
    await this.userService.validateEmailsAvailability(emails)
    // const dids = users.flatMap(user => user.dids.map(did => did.did))
    // await this.userService.validateRepeatingDIDs(dids)
  }

  private async _validateRoles(users: UserDto[]) {
    const roleIds = new Set(users.map(user => user.roleId))
    await this.rolesService.validateRoles([...roleIds])
  }

  async createUsers(id: number, createUserDto: CreateUserDto) {
    try {
      const { users } = createUserDto
      await this.findCompany(id)
      // Validate DTO
      await this._validateUsernamesAndDIDs(users)
      if (users) {
        users.forEach(user => {
          user.companyId = id
          Promise.resolve(this.userService.create(user))
        })
      }
      return {
        message: 'Successfully Created',
      }
    } catch (err) {
      this.logger.log('Error creating Users and DIDs')
      this.logger.log(err)
      throw new BadRequestException(err.message)
    }
  }

  private _searchCompany(search: string) {
    return {
      OR: [
        {
          username: {
            contains: search,
          },
        },
        {
          name: {
            contains: search,
          },
        },
        {
          email: {
            contains: search,
          },
        },
        {
          additionalEmail: {
            contains: search,
          },
        },
        {
          UsersDids: {
            some: {
              dids: {
                deletedAt: null,
                OR: [
                  {
                    did: {
                      contains: search,
                    },
                  },
                ],
              },
            },
          },
        },
      ],
    }
  }

  public async removeBulkCompanies(ids: number[]) {
    const companiesObject = await this.prismaService.companies.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    })
    await companiesObject.forEach(company => {
      this.activityHistoryService.create(
        new ActivityHistoryDto(
          company.name,
          ActionsEnum.COMPANY_DELETED,
          new Date(),
          company.id,
        ),
      )
    })
    const companies = await this.prismaService.companies.deleteMany({
      where: {
        id: {
          in: ids,
        },
      },
    })
    await this.removeCompaniesData(ids)
    if (companies) {
      return {
        message: 'Companies deleted successfully!',
      }
    }
  }

  public async removeCompaniesData(companyIds: number[]) {
    try {
      await this.prismaService.users.deleteMany({
        where: {
          companyId: {
            in: companyIds,
          },
        },
      })
      await this.prismaService.dids.deleteMany({
        where: {
          companyId: {
            in: companyIds,
          },
        },
      })
      await this.prismaService.contacts.deleteMany({
        where: {
          companyId: {
            in: companyIds,
          },
        },
      })
    } catch (error) {
      this.logger.error('Unable to delete data of companies', error.message)
    }
  }

  async calculateUsageCountByDID(users: Users, dids: Dids[]) {
    const userId = users.id
    const startOfMonth = new Date()
    startOfMonth.setUTCHours(0, 0, 0, 0)
    startOfMonth.setUTCMonth(startOfMonth.getUTCMonth(), 1)
    // Adjust for Toronto timezone (UTC-4)
    startOfMonth.setUTCHours(startOfMonth.getUTCHours() - 4)
    const didIds = dids.map(did => did.id)
    const usageCounts = await this.prismaService.messages.groupBy({
      by: ['didId'],
      _sum: {
        units: true,
      },
      where: {
        createdAt: {
          gte: startOfMonth,
        },
        didId: {
          in: didIds,
        },
        userId,
        companyId: users.companyId,
      },
    })

    for (let did of dids) {
      const usageCount = usageCounts.find(usage => usage.didId === did.id)
      did['usageCount'] = usageCount?._sum.units ?? 0
    }
  }

  async calculateUsageCountByUser(users: Users) {
    // for (let did of dids) {
    //   totalUsageLimit += did['usageLimit']
    //   totalUsage += did['usageCount'] ?? 0
    // }

    // const threshold = (users as any).stripeProducts?.messageThreshold
    // users['usageLimit'] = threshold ? threshold : 0
    users['usageCount'] = await this.userService.currentMonthUnitsByUser(users)
  }

  async calculateUsageCountByCompany(company: Companies, users: Users[]) {
    //let totalUsageLimit = 0
    let totalUsage = 0
    //let parsedDids = []

    for (let user of users) {
      // totalUsageLimit = user['usageLimit']
      totalUsage += user['usageCount'] ?? 0
      //const dids = (user as any).dids
      // for (let did of dids) {
      //   if (!parsedDids.includes(did.id)) {
      //     totalUsageLimit += user['usageLimit']
      //     totalUsage += user['usageCount'] ?? 0
      //   }
      //   parsedDids.push(did.id)
      // }
    }

    company['usageLimit'] = company['stripeProducts']?.messageThreshold ?? 0
    company['usageCount'] = totalUsage
  }

  async calculateCommulativeUsageCountByCompany(company: Companies[]) {
    const companyIds: number[] = company.map(c => c.id)

    // let query = `SELECT c.id AS companyId,
    // CAST(SUM(CASE WHEN m.createdAt >= DATE_FORMAT(CONVERT_TZ(NOW(), 'UTC', 'America/Toronto'), '%Y-%m-01 00:00:00') THEN m.units ELSE 0 END) AS UNSIGNED) AS totalUnits,
    // (SELECT SUM(sp.messageThreshold) FROM users u2
    //  LEFT JOIN stripeProducts sp ON sp.id = u2.stripeProductId
    //  WHERE u2.companyId = c.id AND u2.status IN ('${Status.ACTIVE}','${
    //   Status.PENDING
    // }') AND u2.deletedAt IS NULL) AS totalThreshold
    //  FROM companies c
    //  LEFT JOIN users u ON c.id = u.companyId
    //  LEFT JOIN messages m ON u.id = m.userId
    //  LEFT JOIN usersdids ud ON ud.userId = m.userId
    //  WHERE m.companyId IN (${companyIds.join(',')})
    // AND u.status IN ('${Status.ACTIVE}','${Status.PENDING}')
    // AND c.deletedAt IS NULL
    // AND u.deletedAt IS NULL
    // AND m.deletedAt IS NULL
    // AND ud.deletedAt IS NULL
    // GROUP BY c.id;`

    let query = `SELECT c.id AS companyId,
    SUM(CASE WHEN m.createdAt >= DATE_FORMAT(CONVERT_TZ(NOW(), 'UTC', 'America/Toronto'), '%Y-%m-01 00:00:00') THEN m.units ELSE 0 END) AS totalUnits
    FROM companies c
    LEFT JOIN messages m ON c.id = m.companyId 
    LEFT JOIN users u ON u.id = m.userId 
    JOIN stripeProducts sp ON c.stripeProductId = sp.id 
    WHERE c.deletedAt IS NULL AND c.id IN (${companyIds.join(',')})
    AND u.deletedAt IS NULL
    AND u.status IN ('${Status.ACTIVE}','${Status.PENDING}')
    AND sp.deletedAt IS NULL
    GROUP BY c.id`

    // let query = `SELECT sub.companyId,
    // CAST(SUM(totalUnits) AS UNSIGNED) AS totalUnits,
    // sub.totalThreshold
    // FROM (
    // SELECT m.companyId, m.id,
    // MAX(CASE WHEN m.createdAt >= DATE_FORMAT(CONVERT_TZ(NOW(), 'UTC', 'America/Toronto'), '%Y-%m-01 00:00:00') THEN m.units ELSE 0 END) AS totalUnits,
    // (SELECT SUM(sp.messageThreshold)
    //  FROM users u2
    //  LEFT JOIN stripeProducts sp ON sp.id = u2.stripeProductId
    //  WHERE u2.companyId = c.id AND u2.status IN ('${Status.ACTIVE}','${Status.PENDING}')
    //  AND u2.deletedAt IS NULL) AS totalThreshold
    //   FROM companies c
    //   LEFT JOIN users u ON c.id = u.companyId
    //   LEFT JOIN messages m ON u.id = m.userId
    //   LEFT JOIN usersdids ud ON ud.userId = m.userId
    // WHERE
    //   m.companyId IN (${companyIds.join(',')})
    //   AND u.status IN ('${Status.ACTIVE}','${Status.PENDING}')
    //   AND c.deletedAt IS NULL
    //   AND u.deletedAt IS NULL
    //   AND ud.deletedAt IS NULL
    // GROUP BY
    //     m.companyId, m.id
    // ) AS sub
    // GROUP BY
    //   sub.companyId, sub.totalThreshold`

    const result: any = await this.prismaService.$queryRaw(Prisma.raw(query))
    for (let comp of company) {
      let totalUnits = 0
      let found = result.find(r => r.companyId === comp.id)
      if (found) {
        totalUnits = Number(found.totalUnits)
      }
      comp['usageCount'] = totalUnits
      comp['usageLimit'] = (comp as any).stripeProducts?.messageThreshold ?? 0
      delete (comp as any).stripeProducts
    }
    // for (let row of result) {
    //   let found = company.find(c => c.id === row.companyId)
    //   if (found) {
    //     found['usageCount'] = Number(row.totalUnits)
    //     found['usageLimit'] = Number(row.totalThreshold)
    //   }
    // }
  }
}
