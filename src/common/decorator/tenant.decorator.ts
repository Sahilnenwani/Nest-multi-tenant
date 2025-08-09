import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export const TenantContext = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest().reqContext;
    return {
      db: request?.db,
      cache: request?.cache,
      tenant: request?.tenant,
      user: request?.user,
    };
  }
);
