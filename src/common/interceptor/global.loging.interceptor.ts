import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";
import * as requestIp from "request-ip";

@Injectable()
export class RestLoggingInterceptor implements NestInterceptor {
  constructor() {}

  intercept(
    context: ExecutionContext,
    next: CallHandler
  ): Observable<CallHandler> {
    const request = context.switchToHttp().getRequest();
    const startTime = Date.now();

    return next.handle().pipe(
      tap((response) => {
        const logData = {
          timestamp: new Date().toISOString(),
          ip: request.clientIp
            ? request.clientIp
            : requestIp.getClientIp(request),
          method: request.method,
          apiUrl: request.originalUrl,
          queryParams: request.query,
          body: request.body,
          user: request?.reqContext?.user,
          tenant: request?.reqContext?.tenant,
          response,
          duration: `${Date.now() - startTime}`,
        };

        console.log(
          `${logData.apiUrl}: ${logData.method}: ${logData.duration}ms`
        );
      })
    );
  }
}
