// import { Injectable } from '@nestjs/common'
// import { PrismaService } from 'src/prisma/prisma.service'
// import { CreateMessageDto } from '../dto/create-message.dto'
// import { PaginationDto } from '../../common'
// import { Messages } from '@prisma/client'

// @Injectable()
// export class MessagesRepository {
//   constructor(private readonly prisma: PrismaService) {}

//   public async create(createMessageDto: CreateMessageDto): Promise<Messages> {
//     return await this.prisma.messages.create({
//       data: {
//         ...createMessageDto,
//       },
//     })
//   }

//   public async getConversationsByUserId(userId: number): Promise<any> {
//     console.log('getConversationsByUserId')
//     return await this.prisma.messages.findMany({
//       where: {
//         userId,
//       },
//       select: {
//         id: true,
//         userId: true,
//         content: true,
//         autoresponded: true,
//         createdAt: true,
//         contacts: {
//           select: {
//             id: true,
//             firstName: true,
//             lastName: true,
//             phoneNumber: true,
//           },
//         },
//       },
//     })
//   }

//   public async getConversationsByContactId(contactId: number): Promise<any> {
//     console.log('getConversationsByContactId')
//     return await this.prisma.messages.findMany({
//       where: {
//         id: contactId,
//       },
//       select: {
//         id: true,
//         userId: true,
//         content: true,
//         autoresponded: true,
//         createdAt: true,
//         contacts: {
//           select: {
//             id: true,
//             firstName: true,
//             lastName: true,
//             phoneNumber: true,
//           },
//         },
//       },
//     })
//   }

//   async fetchLatestMessagesByContact(
//     didId: number,
//     paginationDto: PaginationDto,
//   ) {
//     const { page, limit } = paginationDto
//     const skip = (page - 1) * limit
//     const messages = await this.prisma.messages.findMany({
//       skip,
//       take: limit,
//       where: {
//         didId,
//       },
//       orderBy: {
//         updatedAt: 'desc',
//       },
//       distinct: ['contactId'],
//       include: {
//         contacts: true,
//       },
//     })
//     return messages
//   }

//   async fetchLatestMessagesCountByContact(didId: number) {
//     const count = await this.prisma.messages.groupBy({
//       where: {
//         didId,
//       },
//       by: ['contactId'],
//     })
//     return count.length
//   }

//   async findMessagesByContactId(
//     contactId: number,
//     paginationDto: PaginationDto,
//   ) {
//     const { page, limit, search } = paginationDto
//     const skip = (page - 1) * limit
//     let whereObj: any = {
//       contactId: {
//         in: [contactId],
//       },
//     }
//     if (search) {
//       whereObj = {
//         contactId: {
//           in: [contactId],
//         },
//         OR: [
//           {
//             content: {
//               contains: search,
//               mode: 'insensitive',
//             },
//           },
//         ],
//       }
//     }

//     const messages = await this.prisma.messages.findMany({
//       skip,
//       take: limit,
//       where: whereObj,
//       orderBy: {
//         updatedAt: 'desc',
//       },
//     })
//     return messages
//   }

//   async findMessagesCountByContactId(contactId: number, search: string) {
//     let whereObj: any = {
//       contactId: {
//         in: [contactId],
//       },
//     }
//     if (search) {
//       whereObj = {
//         contactId: {
//           in: [contactId],
//         },
//         OR: [
//           {
//             content: {
//               contains: search,
//               mode: 'insensitive',
//             },
//           },
//         ],
//       }
//     }
//     const count = await this.prisma.messages.count({
//       where: whereObj,
//     })
//     return count
//   }

//   async searchMessages(didId: number, paginationDto: PaginationDto) {
//     const { page, limit, search } = paginationDto
//     const skip = (page - 1) * limit
//     const messages = await this.prisma.messages.findMany({
//       skip,
//       take: limit,
//       where: {
//         didId,
//         OR: [
//           {
//             content: {
//               contains: search,
//             },
//           },
//           {
//             contacts: {
//               OR: [
//                 {
//                   firstName: {
//                     contains: search,
//                   },
//                 },
//                 {
//                   lastName: {
//                     contains: search,
//                   },
//                 },
//                 {
//                   phoneNumber: {
//                     contains: search,
//                   },
//                 },
//               ],
//             },
//           },
//         ],
//       },
//       orderBy: {
//         updatedAt: 'desc',
//       },
//       include: {
//         contacts: true,
//       },
//     })
//     return messages
//   }

//   async searchMessagesCount(didId: number, search: string) {
//     return await this.prisma.messages.count({
//       where: {
//         didId,
//         OR: [
//           {
//             content: {
//               contains: search,
//             },
//           },
//           {
//             contacts: {
//               OR: [
//                 {
//                   firstName: {
//                     contains: search,
//                   },
//                 },
//                 {
//                   lastName: {
//                     contains: search,
//                   },
//                 },
//                 {
//                   phoneNumber: {
//                     contains: search,
//                   },
//                 },
//               ],
//             },
//           },
//         ],
//       },
//     })
//   }

//   public async removeMessagesByContactId(contactId: number) {
//     return this.prisma.messages.deleteMany({
//       where: {
//         contactId,
//       },
//     })
//   }
// }
