import { Global, Module, ValidationPipe } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from "@nestjs/core";
import { JwtModule } from "@nestjs/jwt";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserModule } from "./modules/users/user.module";
import { Tenant } from "./modules/tenants/tenant.entity";
import { TenantModule } from "./modules/tenants/tenant.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CacheService } from "./common/services/cache/cache.service";
import { RestLoggingInterceptor } from "./common/interceptor/global.loging.interceptor";
import { AppCacheService } from "./common/utils/cache.service";
import { SuccessResponseInterceptor } from "./common/interceptor/global.request-response.interceptor";
import { HttpExceptionsFilter } from "./common/utils/http-exception.filter";
import { MailModule } from "./modules/mail/mail.module";
import { ClientRequestConnectionInterceptor } from "./modules/tenants/interceptor/client.connection.interceptor";

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `sample.env`,
    }),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: "1d" },
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forRoot({
      type: "postgres",
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [Tenant],
      synchronize: true,
      logging: true,
    }),
    UserModule,
    AuthModule,
    TenantModule,
    MailModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ClientRequestConnectionInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: SuccessResponseInterceptor,
    },
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: RestLoggingInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionsFilter,
    },
    CacheService,
    AppCacheService,
  ],
  exports: [JwtModule],
})
export class AppModule {}
