import { BaseRepository } from "../../common/repositories/repository"
import { Repository } from "typeorm"
import { InjectRepository } from "@nestjs/typeorm"
import { Tenant } from "./tenant.entity"

export class TenantRepository extends BaseRepository<Tenant> {
  constructor(
    @InjectRepository(Tenant)
    readonly tenantRepository: Repository<Tenant>
  ) {
    super(tenantRepository)
  }
}
