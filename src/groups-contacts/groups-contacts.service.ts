import { Injectable } from '@nestjs/common'
import { GroupsContactsRepository } from './repositories'
import { CreateGroupsContactsDto } from './dto'

@Injectable()
export class GroupsContactsService {
  constructor(private readonly repository: GroupsContactsRepository) {}

  public async create(createGroupsContactsDto: CreateGroupsContactsDto) {
    return await this.repository.create(createGroupsContactsDto)
  }

  public findAll() {
    return this.repository.findAll()
  }

  public async findOne(id: number) {
    return await this.repository.findOne(id)
  }

  public async remove(id: number) {
    return await this.repository.remove(id)
  }

  //   public async findByUserId(userId: number) {
  //     const userDids = await this.repository.findByUserId(userId)
  //     const didsObj = []
  //     for (const userDid of userDids) {
  //       didsObj.push(userDid.dids)
  //     }
  //     return { dids: didsObj }
  //   }

  //   public async findByUserAndDidId(userId: number, didId: number) {
  //     const userDid = await this.repository.findByUserAndDidId(userId, didId)
  //     if (!userDid) {
  //       throw new NotFoundException(
  //         `DidId: ${didId} not found for userId: ${userId}`,
  //       )
  //     }
  //     return userDid.dids
  //   }

  //   public async findUserByDidNumber(number: string) {
  //     return await this.repository.findUserByDidNumber(number)
  //   }
}
