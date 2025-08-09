import { Controller, Get, Post, Param, Inject } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from "@nestjs/swagger";
import { REQUEST } from "@nestjs/core";
import { TenantService } from "./tenant.service";
import { Tenant } from "./tenant.entity";
import { ServiceResponse } from "src/common/types/request-response.type";

@ApiTags("Tenants")
@Controller("tenants")
export class TenantController {
  constructor(
    private readonly tenantService: TenantService,
    @Inject(REQUEST) private readonly request
  ) {}

  @Get()
  @ApiOperation({ summary: "Get all tenants" })
  @ApiResponse({ status: 200, type: [Tenant] })
  async getTenants(): Promise<ServiceResponse<Tenant[]>> {
    return this.tenantService.findAll();
  }

  @Post("flush-cache")
  @ApiOperation({ summary: "Flush tenant cache" })
  @ApiResponse({ status: 200 })
  async flushTenantCache(): Promise<ServiceResponse<null>> {
    await this.request.reqContext.cache.flushAll();
    return;
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a tenant by ID" })
  @ApiParam({ name: "id", type: String })
  @ApiResponse({ status: 200, type: Tenant })
  async getTenant(@Param("id") id: string): Promise<ServiceResponse<Tenant>> {
    return this.tenantService.findOne(id);
  }
}
