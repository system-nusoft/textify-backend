// import { Injectable } from '@nestjs/common'
// import { NotFoundError } from 'src/common/errors/types/NotFoundError'
// import { PrismaService } from 'src/prisma/prisma.service'
// import { CreateDidDto } from '../dto/create-did.dto'
// import { UpdateDidDto } from '../dto/update-did.dto'
// import { Dids } from '@prisma/client'

// @Injectable()
// export class DidsRepository {
//   constructor(private readonly prisma: PrismaService) {}

//   public async create(createDidDto: CreateDidDto): Promise<Dids> {
//     // delete createDidDto.userId
//     // return this.prisma.dids.create({
//     //   data: createDidDto,
//     // });
//     const data = {
//       ...createDidDto,
//       tn: createDidDto.did
//     }
//     return await this.prisma.dids.create({ data })
//   }

//   // async createDidWithExistUser(createDidDto: CreateDidDto): Promise<any> {
//   //   const user = await this.prisma.users.findUnique({
//   //     where: {
//   //       id: createDidDto.userId,
//   //     },
//   //   })

//   //   delete createDidDto.userId

//   //   if (!user) {
//   //     throw new NotFoundError('User not found.')
//   //   }

//   //   const did = this.prisma.usersDids.create({
//   //     data: {
//   //       users: {
//   //         connect: {
//   //           id: user.id,
//   //         },
//   //       },
//   //       dids: {
//   //         create: {
//   //           ...createDidDto,
//   //         },
//   //       },
//   //     },
//   //     include: {
//   //       dids: {
//   //         select: {
//   //           did: true,
//   //           tn: true,
//   //           companies: true,
//   //           createdAt: true,
//   //         },
//   //       },
//   //       users: {
//   //         select: {
//   //           username: true,
//   //           createdAt: true,
//   //         },
//   //       },
//   //     },
//   //   })

//   //   return did
//   // }

//   findAll(): Promise<Dids[]> {
//     return this.prisma.dids.findMany({
//       orderBy: [
//         {
//           id: 'asc',
//         },
//       ],
//     })
//   }

//   public async findOne(id: number): Promise<Dids> {
//     return await this.prisma.dids.findUnique({
//       where: {
//         id,
//       },
//     })
//   }

//   public async findByDid(did: string): Promise<Dids[]> {
//     return await this.prisma.dids.findMany({
//       where: {
//         did,
//       },
//       include: {
//         companies: {
//           select: {
//             name: true,
//             email: true,
//             createdAt: true,
//           },
//         },
//         UsersDids: {
//           select: {
//             users: true,
//           },
//         },
//       },
//     })
//   }

//   public async findByCompanyId(companyId: number): Promise<Dids[]> {
//     return await this.prisma.dids.findMany({
//       where: {
//         companyId,
//       },
//       include: {
//         companies: {
//           select: {
//             name: true,
//             email: true,
//             createdAt: true,
//           },
//         },
//         UsersDids: {
//           select: {
//             users: true,
//           },
//         },
//       },
//     })
//   }

//   public async findByUserId(userId: number): Promise<Dids> {
//     const userDid = await this.prisma.usersDids.findFirst({
//       where: {
//         userId,
//       },
//     })
//     if (!userDid) {
//       throw new NotFoundError('Did not found.')
//     }

//     const did = await this.findOne(userDid.didId)

//     return did
//   }

//   public async update(
//     id: number,
//     updateDidDto: UpdateDidDto,
//   ): Promise<Dids> {
//     return await this.prisma.dids.update({
//       where: {
//         id,
//       },
//       data: updateDidDto,
//       // include: {
//       //   UsersDids: {
//       //     select: {
//       //       dids: true,
//       //       users: true,
//       //     },
//       //   },
//       // },
//     })
//   }

//   // async updateDidInsertUser(
//   //   id: number,
//   //   updateDidDto: UpdateDidDto,
//   // ): Promise<any> {
//   //   const user = await this.prisma.users.findUnique({
//   //     where: {
//   //       id: updateDidDto.userId,
//   //     },
//   //   })

//   //   delete updateDidDto.userId

//   //   if (!user) {
//   //     throw new NotFoundError('User not found.')
//   //   }

//   //    const did = this.prisma.usersDids.create({
//   //   data: {
//   //     users: {
//   //       connect: {
//   //         id: user.id,
//   //       },
//   //     },
//   //     dids: {
//   //       connect: {
//   //         id: id,
//   //       },
//   //     },
//   //   },
//   //   include: {
//   //     dids: {
//   //       select: {
//   //         did: true,
//   //         tn: true,
//   //         companies: true,
//   //         createdAt: true,
//   //       },
//   //     },
//   //     users: {
//   //       select: {
//   //         username: true,
//   //         createdAt: true,
//   //       },
//   //     },
//   //   },
//   // })

//   // return did
//   // }

//   public async findUserByDidNumber(number: string) {
//     return this.prisma.dids.findFirst({
//       where: {
//         did: number,
//       },
//     })
//   }
// }