import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../prisma/prisma.service'
import { GroupsContacts } from '@prisma/client'
import { CreateGroupsContactsDto } from '../dto'

@Injectable()
export class GroupsContactsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(
    createGroupsContactsDto: CreateGroupsContactsDto,
  ): Promise<any> {
    return await this.prisma.groupsContacts.create({
      data: createGroupsContactsDto,
    })
  }

  public async findById(groupId: number): Promise<any> {
    return await this.prisma.groupsContacts.findMany({
      where: {
        groupId
      }
    })
  }

  public findAll(): Promise<GroupsContacts[]> {
    return this.prisma.groupsContacts.findMany({
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number): Promise<GroupsContacts> {
    return await this.prisma.groupsContacts.findUnique({
      where: {
        id,
      },
    })
  }

  public async remove(id: number): Promise<GroupsContacts> {
    return await this.prisma.groupsContacts.delete({
      where: {
        id,
      },
    })
  }

  //   public async findByUserId(userId: number): Promise<any> {
  //     return await this.prisma.groupContacts.findMany({
  //       where: {
  //         userId,
  //       },
  //       include: {
  //         dids: true,
  //       },
  //     })
  //   }

  //   public async findByUserAndDidId(userId: number, didId: number): Promise<any> {
  //     return await this.prisma.groupContacts.findFirst({
  //       where: {
  //         didId,
  //         userId,
  //       },
  //       include: {
  //         dids: true,
  //       },
  //     })
  //   }

  //   public async findUserByDidNumber(number: string) {
  //     return await this.prisma.$queryRaw`SELECT * FROM usersdids
  //     JOIN dids ON dids.id = usersdids.didId
  //     JOIN users ON users.id = usersdids.userId
  //     WHERE dids.did = ${number}`
  //   }
}
