// import { Injectable } from '@nestjs/common'
// import { PrismaService } from 'src/prisma/prisma.service'
// import { SignupDto } from '../dto/signup.dto'
// import { UpdateUserDto } from '../dto/update-user.dto'
// import { Users } from '@prisma/client'
// import { CreateUserDto } from '../dto/create-user.dto'

// @Injectable()
// export class UsersRepository {
//   constructor(private readonly prisma: PrismaService) {}

//   public async signup(signupDto: SignupDto | CreateUserDto): Promise<Users> {
//     return this.prisma.users.create({
//       data: signupDto,
//       include: {
//         companies: {
//           select: {
//             name: true,
//             email: true,
//             createdAt: true,
//           },
//         },
//       },
//     })
//   }

//   public findAll(): Promise<Users[]> {
//     return this.prisma.users.findMany({
//       orderBy: [
//         {
//           id: 'asc',
//         },
//       ],
//     })
//   }

//   public async findOne(id: number): Promise<Users> {
//     return this.prisma.users.findUnique({
//       where: {
//         id,
//       },
//     })
//   }

//   public async findByName(name: string): Promise<Users> {
//     return this.prisma.users.findUnique({
//       where: {
//         username: name,
//       },
//     })
//   }

//   public async update(
//     id: number,
//     updateUserDto: UpdateUserDto,
//   ): Promise<Users> {
//     return this.prisma.users.update({
//       where: {
//         id,
//       },
//       data: updateUserDto,
//     })
//   }

//   public async remove(id: number): Promise<Users> {
//     return this.prisma.users.delete({
//       where: {
//         id,
//       },
//     })
//   }
// }
