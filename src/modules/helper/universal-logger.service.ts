import { Injectable, Scope, ConsoleLogger } from "@nestjs/common"

@Injectable({ scope: Scope.TRANSIENT })
export class UniversalLoggerService extends ConsoleLogger {
  constructor(context: string) {
    super(context)
  }

  /* eslint-disable  @typescript-eslint/no-explicit-any */
  log(message: any, api: string) {
    super.log(`${JSON.stringify(message)} - ${api}`)
  }

  /* eslint-disable  @typescript-eslint/no-explicit-any */
  error(message: any, api: string) {
    super.error(`${JSON.stringify(message)} - ${api}`)
  }
}
