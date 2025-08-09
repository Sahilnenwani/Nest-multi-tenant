import { Module } from "@nestjs/common";
import { DateHelper } from "./date.service";
import { UniversalLoggerService } from "./universal-logger.service";
import { ErrorMessageService } from "./error-message.service";
import { OtpService } from "./services/otp.service";
import { AppCacheService } from "src/common/utils/cache.service";

@Module({
  imports: [],
  providers: [
    DateHelper,
    UniversalLoggerService,
    ErrorMessageService,
    OtpService,
    AppCacheService,
  ],
  exports: [OtpService],
})
export class HelperModule {}
