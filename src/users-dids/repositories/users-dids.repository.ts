import { Injectable, NotFoundException } from '@nestjs/common'
import { CreateUsersDidsDto } from '../dto/create-users-dids.dto'
import { PrismaService } from 'src/prisma/prisma.service'
import { UsersDids } from '@prisma/client'

@Injectable()
export class UsersDidsRepository {
  constructor(private readonly prisma: PrismaService) {}

  public async create(createUsersDidsDto: CreateUsersDidsDto): Promise<any> {
    return await this.prisma.usersDids.create({
      data: createUsersDidsDto,
    })
  }

  public findAll(): Promise<UsersDids[]> {
    return this.prisma.usersDids.findMany({
      orderBy: [
        {
          id: 'asc',
        },
      ],
    })
  }

  public async findOne(id: number): Promise<UsersDids> {
    return await this.prisma.usersDids.findUnique({
      where: {
        id,
      },
    })
  }

  public async remove(id: number): Promise<UsersDids> {
    return await this.prisma.usersDids.delete({
      where: {
        id,
      },
    })
  }

  public async findByUserId(userId: number): Promise<any> {
    return await this.prisma.usersDids.findMany({
      where: {
        userId,
      },
      include: {
        dids: true,
      },
    })
  }

  public async findByUserAndDidId(userId: number, didId: number): Promise<any> {
    return await this.prisma.usersDids.findFirst({
      where: {
        didId,
        userId,
      },
      include: {
        dids: true,
      },
    })
  }

  public async findUserByDidNumber(number: string) {
    return await this.prisma.$queryRaw`SELECT * FROM usersdids
    JOIN dids ON dids.id = usersdids.didId
    JOIN users ON users.id = usersdids.userId
    WHERE dids.did = ${number}
    AND dids.deletedAt IS NULL`
  }

  public async findUserByUserId(userId: number) {
    return await this.prisma.users.findFirst({
      where: {
        id: userId
      }
    })
  }

  public async findDidByDidId(didId: number) {
    return await this.prisma.dids.findFirst({
      where: {
        id: didId
      }
    })
  }

  public async findDidIdsByUserId(userId: number): Promise<number[]> {
    const usersDids = await this.prisma.usersDids.findMany({
      where: {
        userId: userId
      }
    });

    // Extracting didIds from usersDids array
    const didIds = usersDids.map(usersDid => usersDid.didId);
    return didIds
  }

  public async deleteDidsByIds(didIds: number[]) {
    return await this.prisma.dids.deleteMany({
      where: {
        id: {
          in: didIds
        }
      }
    })
  }

  public async findUserIdsByDidId(didId: number) {
    const usersDids = await this.prisma.usersDids.findMany({
      where: {
        didId: didId
      }
    });

    // Extracting userIds from usersDids array
    const userIds = usersDids.map(usersDid => usersDid.userId);
    return userIds
  }

  public async removeUsersIdFromDidId(userId: number, didId: number) {
    const usersDid = await this.prisma.usersDids.findFirst({
      where: {
        userId,
        didId
      }
    })
    if (!usersDid) {
      throw new NotFoundException('DID not found against the requested User')
    }
    return await this.prisma.usersDids.delete({
      where: {
        id: usersDid.id
      }
    })
  }

  public async deleteDidWithNoAssociations(didId: number) {
    const count = await this.prisma.usersDids.count({
      where: {
        didId: didId
      }
    })
    if (!count || count === 0) {
      return await this.prisma.dids.delete({
        where: {
          id: didId
        }
      })
    } else {
      return {
        message: 'User removed for Did successfully'
      } 
    }
  }
}
