import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserService } from "./servcies/user.service";
import { User } from "./entities/user.entity";
import { UserController } from "./user.controller";
import { Tenant } from "../tenants/tenant.entity";
import { TenantModule } from "../tenants/tenant.module";
import { AppCacheService } from "src/common/utils/cache.service";
import { UniversalLoggerService } from "../helper/universal-logger.service";
import { MailModule } from "../mail/mail.module";
import { HelperModule } from "../helper/helper.module";
import { UserQueryService } from "./servcies/user.query.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Tenant]),
    TenantModule,
    MailModule,
    HelperModule,
  ],
  controllers: [UserController],
  providers: [
    UserService,
    AppCacheService,
    UniversalLoggerService,
    UserQueryService,
  ],
  exports: [UserService, UserQueryService],
})
export class UserModule {}
