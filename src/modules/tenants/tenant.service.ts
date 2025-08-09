import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Tenant } from "./tenant.entity";
import { CreateTenantDTO } from "./dto/create-tenant.dto";
import { CacheService } from "src/common/services/cache/cache.service";
import { ServiceResponse } from "src/common/types/request-response.type";

@Injectable()
export class TenantService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
    private readonly cacheSrv: CacheService
  ) {}

  async create(createTenantDto: CreateTenantDTO): Promise<Tenant> {
    return await this.tenantRepository.save(createTenantDto);
  }

  async findAll(): Promise<ServiceResponse<Tenant[]>> {
    const res = await this.tenantRepository.find();
    return res;
  }

  async findTenantById(tenantId: string): Promise<ServiceResponse<Tenant>> {
    return await this.tenantRepository.findOne({ where: { id: tenantId } });
  }

  async findTenantByAccountId(accountId: string): Promise<Tenant> {
    const cachedTenant: Tenant = (await this.cacheSrv.getTSCache(
      accountId,
      "CONFIG"
    )) as unknown as Tenant;
    if (cachedTenant) return cachedTenant;

    const tenant = await this.tenantRepository.findOne({
      where: { accountId },
    });

    if (!tenant) throw new NotFoundException("Teannt not found");

    await this.cacheSrv.setTSCache(accountId, "CONFIG", tenant, 24 * 60 * 60);
    return tenant;
  }

  async findOne(id: string): Promise<ServiceResponse<Tenant>> {
    const tenant = await this.tenantRepository.findOne({
      where: { id },
    });
    if (!tenant) throw new NotFoundException(`Tenant with ID ${id} not found`);

    return tenant;
  }
}
