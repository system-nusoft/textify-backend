import { Injectable, NotFoundException } from '@nestjs/common'
import { CreateRoleDto } from './dto/create-role.dto'
import { UpdateRoleDto } from './dto/update-role.dto'
import { PrismaService } from '../prisma/prisma.service'
import { Roles } from '@prisma/client'

@Injectable()
export class RolesService {
  constructor(private readonly prismaService: PrismaService) {}

  public async create(createRoleDto: CreateRoleDto): Promise<Roles> {
    return await this.prismaService.roles.create({
      data: createRoleDto,
    })
  }

  public findAll(): Promise<Roles[]> {
    return this.prismaService.roles.findMany({
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number): Promise<Roles> {
    return await this.prismaService.roles.findUnique({
      where: {
        id,
      },
    })
  }

  public async update(
    id: number,
    updateRoleDto: UpdateRoleDto,
  ): Promise<Roles> {
    return await this.prismaService.roles.update({
      where: {
        id,
      },
      data: updateRoleDto,
    })
  }

  public async remove(id: number): Promise<Roles> {
    return await this.prismaService.roles.delete({
      where: {
        id,
      },
    })
  }

  public async validateRoles(roleIds: number[]) {
    const rolesFound = await this.prismaService.roles.findMany({
      where: {
        id: {
          in: roleIds,
        },
      },
    })
    if (roleIds.length !== rolesFound.length) {
      throw new NotFoundException(`Role not found.`)
    }
  }
}
