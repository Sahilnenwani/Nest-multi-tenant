import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { Response } from "express";
import {
  HttpMethodAction,
  HttpMethodStatusCode,
  HTTPResponse,
  RequestResponse,
  ServiceResponse,
} from "../types/request-response.type";

@Injectable()
export class SuccessResponseInterceptor<T> implements NestInterceptor {
  private getStatusCode(method: string): number {
    return (
      HttpMethodStatusCode[method as keyof typeof HttpMethodStatusCode] || 200
    );
  }

  private getAction(method: string): string {
    return (
      HttpMethodAction[method as keyof typeof HttpMethodAction] || "processed"
    );
  }

  private formatRoute(url: string): string {
    return url.replace(/\//g, " ").trim();
  }

  private extractData(result: ServiceResponse<T>): T | null {
    const response = result as RequestResponse<T>;

    if (!response.data && !response.msg && !response.status && !response.meta) {
      return result as T;
    }

    return response.data || null;
  }

  intercept(
    context: ExecutionContext,
    next: CallHandler
  ): Observable<HTTPResponse<T>> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const method = request.method;

    return next.handle().pipe(
      map((result: ServiceResponse<T>) => {
        const statusCode = this.getStatusCode(method);
        const data = this.extractData(result);
        const route = this.formatRoute(request.url);
        const action = this.getAction(method);
        const requestResponse = result as RequestResponse<T>;

        response.status(requestResponse?.status ?? statusCode);

        return {
          data,
          meta: requestResponse.meta ?? null,
          msg: requestResponse?.msg ?? `${route} ${action} successfully`,
          success: requestResponse.success ?? true,
        } as HTTPResponse<T>;
      })
    );
  }
}
