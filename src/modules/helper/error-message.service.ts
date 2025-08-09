import { Injectable } from "@nestjs/common"

@Injectable()
export class ErrorMessageService {
  ACCESS_DENIED =
    "Access Denied: This operation is only allowed for administrators."
}
