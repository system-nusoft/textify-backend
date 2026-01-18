// import { Injectable } from '@nestjs/common'
// import { PrismaService } from 'src/prisma/prisma.service'
// import { CreateRoleDto } from '../dto/create-role.dto'
// import { UpdateRoleDto } from '../dto/update-role.dto'
// import { Roles } from '@prisma/client'

// @Injectable()
// export class RolesRepository {
//   constructor(private readonly prisma: PrismaService) {}

//   public async create(createRoleDto: CreateRoleDto): Promise<Roles> {
//     return await this.prisma.roles.create({
//       data: createRoleDto,
//     })
//   }

//   public findAll(): Promise<Roles[]> {
//     return this.prisma.roles.findMany({
//       orderBy: [
//         {
//           id: 'asc',
//         },
//       ],
//     })
//   }

//   public async findOne(id: number): Promise<Roles> {
//     return await this.prisma.roles.findUnique({
//       where: {
//         id,
//       },
//     })
//   }

//   public async update(
//     id: number,
//     updateRoleDto: UpdateRoleDto,
//   ): Promise<Roles> {
//     return await this.prisma.roles.update({
//       where: {
//         id,
//       },
//       data: updateRoleDto,
//     })
//   }

//   public async remove(id: number): Promise<Roles> {
//     return await this.prisma.roles.delete({
//       where: {
//         id,
//       },
//     })
//   }
// }
