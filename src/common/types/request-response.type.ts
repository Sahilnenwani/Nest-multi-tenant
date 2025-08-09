export type HTTPResponse<T> = {
  data: T;
  msg: string;
};

export type Meta = {
  page: number;
  limit: number;
  total: number;
  totalCount?: number;
};

export type RequestResponse<T> = {
  data: T;
  msg: string;
  status: number;
  success: boolean;
  meta: Meta;
};

export type ServiceResponse<T> = Partial<RequestResponse<T>> | T;

export enum HttpMethodAction {
  GET = "fetched",
  POST = "created",
  PUT = "updated",
  PATCH = "patched",
  DELETE = "deleted",
}

export enum HttpMethodStatusCode {
  GET = 200,
  POST = 201,
}
