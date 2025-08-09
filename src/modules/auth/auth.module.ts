import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { Tenant } from "../tenants/tenant.entity";
import { User } from "../users/entities/user.entity";
import { UniversalLoggerService } from "../helper/universal-logger.service";
import { AppCacheService } from "src/common/utils/cache.service";
import { MailModule } from "../mail/mail.module";
import { HelperModule } from "../helper/helper.module";
import { UserService } from "../users/servcies/user.service";
import { UserQueryService } from "../users/servcies/user.query.service";

@Module({
  imports: [TypeOrmModule.forFeature([User, Tenant]), MailModule, HelperModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    UniversalLoggerService,
    AppCacheService,
    UserService,
    UserQueryService,
  ],
  exports: [AuthService],
})
export class AuthModule {}
