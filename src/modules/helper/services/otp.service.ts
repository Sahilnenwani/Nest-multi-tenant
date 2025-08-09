import { BadRequestException, Injectable } from "@nestjs/common";
import { AppCacheService } from "src/common/utils/cache.service";
import { UniversalLoggerService } from "src/modules/helper/universal-logger.service";
import generateApiKey from "generate-api-key";
import { RequestContext } from "src/common/dto/db";
import {
  CachedOtp,
  CacheOptResponse,
  GenerateOtpInput,
  OtpCacheKeys,
  VerifyOtpInput,
} from "../types/otp.types";

@Injectable()
export class OtpService {
  constructor(
    private readonly cacheService: AppCacheService,
    private readonly universalLoggerService: UniversalLoggerService
  ) {
    this.universalLoggerService.setContext(OtpService.name);
  }

  async generateOtp(
    generateOtp: GenerateOtpInput,
    ctx: RequestContext
  ): Promise<string> {
    const { email, phone } = generateOtp;

    this.cacheService.setRedisClient(ctx.cache);

    const otp = generateApiKey({
      method: "string",
      length: 6,
      pool: "abcdefghijklmnopqrstuvwxyz0123456789",
    }) as string;

    const { cache, key } = await this.getCachedOtp({ email, phone }, ctx);
    if (cache && cache.attempts >= 3)
      throw new BadRequestException(
        "Retry limit exceeded. Please try again later."
      );

    this.universalLoggerService.log(
      { msg: `OTP:${otp} generated for the key:${key}` },
      "generateOtp"
    );
    if (cache) cache.attempts += 1;

    await this.cacheService.setHCache(
      key,
      {
        otp,
        attempts: cache?.attempts ?? 0,
        isVerified: "false",
      },
      5 * 60
    );
    return otp;
  }

  async verifyOtp(
    verifyOtpOtp: VerifyOtpInput,
    ctx: RequestContext
  ): Promise<boolean> {
    const { email, phone, otp } = verifyOtpOtp;
    this.cacheService.setRedisClient(ctx.cache);

    const { cache, key } = await this.getCachedOtp({ email, phone }, ctx);
    this.universalLoggerService.log(
      { msg: `OTP:${otp} is being verified for the key:${key}` },
      "verifyOtp"
    );

    if (cache.otp !== otp) throw new BadRequestException("otp is invalid");

    await this.cacheService.setHCache(key, { isVerified: true }, 2 * 60);

    return true;
  }

  async getCachedOtp(
    otpCacheKeys: OtpCacheKeys,
    ctx
  ): Promise<CacheOptResponse> {
    this.cacheService.setRedisClient(ctx.cache);
    const { email, phone } = otpCacheKeys;
    if (!email && !phone)
      throw new BadRequestException("one of the email and phone is required");

    const key = `${email ?? phone}:OTP`;

    const cache = await this.cacheService.getHCache<CachedOtp>(key);
    return { cache, key };
  }
}
