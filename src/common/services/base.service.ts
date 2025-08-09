import { EntityTarget, Repository } from "typeorm";
import { RequestContext } from "../dto/db";

export class BaseService<Entity> {
  constructor(private entity: EntityTarget<Entity>) {}

  getRepo(ctx: RequestContext): Repository<Entity> {
    return ctx.db.read.getRepository(this.entity);
  }
}
