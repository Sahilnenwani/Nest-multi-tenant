import { Injectable } from "@nestjs/common";
import { BaseService } from "src/common/services/base.service";
import { User } from "../entities/user.entity";
import { RequestContext } from "src/common/dto/db";
import { USER_STATUS } from "src/common/enum/common.enum";
import { MoreThan } from "typeorm";
import * as moment from "moment";

@Injectable()
export class UserQueryService extends BaseService<User> {
  constructor() {
    super(User);
  }

  async getUsers(ctx: RequestContext) {
    const repo = this.getRepo(ctx);
    return repo.createQueryBuilder().getMany();
  }

  async findUser(
    ctx: RequestContext,
    filter: {
      id?: string;
      email?: string;
      userName?: string;
      phone?: string;
      status?: USER_STATUS;
    }
  ) {
    const repo = this.getRepo(ctx);
    const queryBuilder = repo.createQueryBuilder("user");

    const conditions = [];
    if (filter.email) conditions.push("user.email = :email");
    if (filter.userName) conditions.push("user.userName = :userName");
    if (filter.phone) conditions.push("user.phone = :phone");
    if (filter.id) conditions.push("user.id = :id");

    if (conditions.length > 0) {
      queryBuilder.where(conditions.join(" OR "), filter);
    }

    if (filter.status) {
      queryBuilder.andWhere("user.status = :status", { status: filter.status });
    }

    return queryBuilder.getOne();
  }

  async findUserById(ctx: RequestContext, id: string) {
    const repo = this.getRepo(ctx);
    return repo.findOne({ where: { id } });
  }

  async updateUser(ctx: RequestContext, id: string, data: Partial<User>) {
    const repo = this.getRepo(ctx);
    const result = await repo.update({ id }, data);
    return !!result;
  }

  async validateUserToken(
    ctx: RequestContext,
    id: string,
    token: string
  ): Promise<boolean> {
    const repo = this.getRepo(ctx);
    const userFound = await repo.findOne({
      select: {
        id: true,
      },
      where: {
        id,
        token,
        tokenExpiry: MoreThan(moment().add(2, "minutes").toDate()),
      },
    });
    return userFound ? true : false;
  }
}
