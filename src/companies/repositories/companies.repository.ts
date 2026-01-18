// import { Injectable } from '@nestjs/common'
// import { Companies } from '@prisma/client'
// import { PrismaService } from 'src/prisma/prisma.service'

// @Injectable()
// export class CompaniesRepository {
//   constructor(private readonly prisma: PrismaService) {}

//   public async create(company: any): Promise<Companies> {
//     //const users = createCompanyDto.users
//     // //const hashedPassword = await bcrypt.hash(user.password, 10)

//     // delete createCompanyDto.users
//     return await this.prisma.companies.create({
//       data: {
//         // name: createCompanyDto.name,
//         // timeZone: createCompanyDto.timeZone,
//         // status: createCompanyDto.status,
//         // category: createCompanyDto.category,
//         // notes: createCompanyDto.notes,
//         ...company,
//       },
//     })

//     // return await this.prisma.companies.create({
//     //   data
//     // })
//   }

//   public findAll(): Promise<Companies[]> {
//     return this.prisma.companies.findMany({
//       include: {
//         users: {
//           select: {
//             username: true,
//             name: true,
//             phoneNumber: true,
//             additionalEmail: true,
//             roleId: true,
//             createdAt: true,
//           },
//         },
//       },
//     })
//   }

//   public async findOne(id: number): Promise<Companies> {
//     return this.prisma.companies.findUnique({
//       where: {
//         id,
//       },
//       include: {
//         users: {
//           select: {
//             username: true,
//             name: true,
//             phoneNumber: true,
//             additionalEmail: true,
//             roleId: true,
//             createdAt: false,
//           },
//         },
//         dids: {
//           select: {
//             did: true,
//             tn: true,
//             companies: false,
//             createdAt: true,
//           },
//         },
//       },
//     })
//   }

//   // async findByName(name: string): Promise<Companies> {
//   //   return this.prisma.company.findUnique({
//   //     where: {
//   //       name
//   //     },
//   //     include: {
//   //       users: {
//   //         select: {
//   //           email: true,
//   //           name: true,
//   //           createdAt: true,
//   //         },
//   //       },
//   //     },
//   //   })
//   // }

//   // public async update(
//   //   id: number,
//   //   updateCompanyDto: UpdateCompanyDto,
//   // ): Promise<Companies> {
//   //   return this.prisma.companies.update({
//   //     where: {
//   //       id,
//   //     },
//   //     data: {
//   //       ...updateCompanyDto,
//   //     },
//   //     include: {
//   //       users: {
//   //         select: {
//   //           username: true,
//   //           name: true,
//   //           phoneNumber: true,
//   //           additionalEmail: true,
//   //           roleId: true,
//   //           createdAt: true,
//   //         },
//   //       },
//   //     },
//   //   })
//   // }

//   public async remove(id: number): Promise<Companies> {
//     return this.prisma.companies.delete({
//       where: {
//         id,
//       },
//     })
//   }

//   // async getStatus(id: number): Promise<Companies> {
//   //   return await this.prisma.companies.findUnique({
//   //     where: {
//   //       id,
//   //     },
//   //           select: {
//   //       id: false,
//   //       name: false,
//   //       email: false,
//   //       isActive: true,
//   //       autoresponderOn: false,
//   //       autoresponderMessage: false,
//   //       timeZone: false,
//   //       billedExternally: true,
//   //       autoresponderAlwaysOn: false,
//   //       stripeCustomerId: false,
//   //       aditionalEmail: false,
//   //       stripeProductId: false,
//   //       stripeSubscriptionId: false,
//   //       createdAt: false,
//   //       updatedAt: false,}
//   //     include: {
//   //       dids: {
//   //         select: {
//   //           did: false,
//   //           tn: false,
//   //           needsSetup: true,
//   //           companies: false,
//   //           createdAt: false,
//   //         },
//   //       },
//   //       stripeSubscriptions: {
//   //         select: {
//   //           id: false,
//   //           companies: false,
//   //           subscriptionId: false,
//   //           status: true,
//   //           messageLimit: false,
//   //           signatureS3Key: false,
//   //           createdAt: false,
//   //           updatedAt: false,
//   //         },
//   //       },
//   //     },
//   //   })
//   // }

//   public async getStatus(id: number): Promise<any> {
//     return await this.prisma.companies.findUnique({
//       where: {
//         id,
//       },
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         timeZone: true,
//         additionalEmail: true,
//         createdAt: true,
//         updatedAt: true,
//         dids: {
//           select: {
//             did: true,
//           },
//         },
//       },
//     })
//   }

//   public async getCompanyPlan(id: number): Promise<any> {
//     console.log('Type of id: ', typeof id)
//     return await this.prisma.companies.findUnique({
//       where: {
//         id,
//       },
//       select: {
//         id: true,
//         name: true,
//         email: false,
//         additionalEmail: true,
//         timeZone: false,
//         createdAt: false,
//         updatedAt: false,
//       },
//     })
//   }
// }
