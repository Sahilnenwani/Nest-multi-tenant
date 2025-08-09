import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UniversalLoggerService } from "../helper/universal-logger.service";
import { TenantDbConnectionService } from "./db-connection.service";
import { Tenant } from "./tenant.entity";
import { TenantRepository } from "./tenant.repository";
import { TenantService } from "./tenant.service";
import { CacheService } from "src/common/services/cache/cache.service";
import { ConfigService } from "@nestjs/config";
import { TenantController } from "./tenant.controller";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [TypeOrmModule.forFeature([Tenant]), AuthModule],

  providers: [
    TenantRepository,
    TenantService,
    TenantDbConnectionService,
    UniversalLoggerService,
    CacheService,
    ConfigService,
  ],
  exports: [TenantService, TenantDbConnectionService],
  controllers: [TenantController],
})
export class TenantModule {}
