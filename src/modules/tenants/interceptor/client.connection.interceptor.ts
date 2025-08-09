import {
  Injectable,
  ExecutionContext,
  NestInterceptor,
  CallHandler,
  UnauthorizedException,
  BadRequestException,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { TenantDbConnectionService } from "../db-connection.service";
import { Reflector } from "@nestjs/core";
import { UserService } from "src/modules/users/servcies/user.service";
import { JwtService } from "@nestjs/jwt";
import { TokenPayload } from "src/modules/auth/types/token.types";

@Injectable()
export class ClientRequestConnectionInterceptor implements NestInterceptor {
  constructor(
    private readonly dbConnectionService: TenantDbConnectionService,
    private readonly reflector: Reflector,
    private readonly userService: UserService,
    private readonly jwtService: JwtService
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler
  ): Promise<Observable<CallHandler>> {
    const request = context.switchToHttp().getRequest();
    const allowUnauthorizedRequest =
      this.reflector.get<boolean>(
        "allowUnauthorizedRequest",
        context.getHandler()
      ) ??
      this.reflector.get<boolean>(
        "allowUnauthorizedRequest",
        context.getClass()
      );

    const accountId = request.headers["x-account-id"];
    if (!accountId) {
      throw new BadRequestException("Provide Tenant account id");
    }

    request["reqContext"] = {};

    const { tenant, mainDb, readDb } =
      await this.dbConnectionService.getDBConnection(accountId);
    if (!tenant) {
      throw new BadRequestException("Tenant not found");
    }

    request.reqContext.db = { main: mainDb, read: readDb };
    request.reqContext.tenant = tenant;

    const cache = await this.dbConnectionService.getRedisConnection(tenant);
    request.reqContext.cache = cache;

    if (allowUnauthorizedRequest) {
      return next.handle();
    }

    const authHeader = request.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedException(
        "Missing or invalid authorization header"
      );
    }

    const token = authHeader.split(" ")[1];
    let tokenPayload: TokenPayload;

    try {
      tokenPayload = this.jwtService.verify(token);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      throw new UnauthorizedException("Invalid or expired token");
    }

    const user = await this.userService.getUser(
      { userName: tokenPayload.user.userName },
      request["reqContext"]
    );
    if (!user) throw new BadRequestException("user doesn't exists");

    request["reqContext"].user = user;

    return next.handle();
  }
}
