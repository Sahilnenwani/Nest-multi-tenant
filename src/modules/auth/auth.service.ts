import { BadRequestException, Injectable } from "@nestjs/common";
import * as _ from "lodash";
import { RequestContext } from "../../common/dto/db";
import { LoginUserDTO } from "./dto/login-user.dto";
import { comparePassword, hashPassword } from "../../common/utils/hash.util";
import { UserService } from "../users/servcies/user.service";
import { USER_STATUS } from "src/common/enum/common.enum";
import { SignupDTO } from "./dto/signup-user.dto";
import { User } from "../users/entities/user.entity";
import { GenerateOtpDTO, VerifyOtpOtpDTO } from "./dto/otp.dto";
import { UniversalLoggerService } from "../helper/universal-logger.service";
import { JwtService } from "@nestjs/jwt";
import { AppCacheService } from "src/common/utils/cache.service";
import { TokenUser } from "./types/token.types";
import { generateFromEmail } from "unique-username-generator";
import { GenerateUserNameDTO, ValidateUserNameDTO } from "./dto/username.dto";
import { ServiceResponse } from "src/common/types/request-response.type";
import { LoginAndSignUpDataResp } from "./types/response.types";
import { LoginFilter } from "./types/auth.type";
import { MailService } from "../mail/mail.service";
import { OtpService } from "../helper/services/otp.service";

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly universalLoggerService: UniversalLoggerService,
    private readonly jwtService: JwtService,
    private readonly cacheService: AppCacheService,
    private readonly mailSrv: MailService,
    private readonly otpService: OtpService
  ) {
    this.universalLoggerService.setContext(AuthService.name);
  }

  async loginUser(
    loginDTO: LoginUserDTO,
    ctx: RequestContext
  ): Promise<ServiceResponse<LoginAndSignUpDataResp>> {
    if (!loginDTO.email && !loginDTO.phone)
      throw new BadRequestException(
        "one of the email and phone is required for login"
      );
    const filter: LoginFilter = { status: USER_STATUS.ACTIVE };
    if (loginDTO.email) filter.email = loginDTO.email;
    else filter.phone = loginDTO.phone;

    const user = await this.userService.getUser(filter, ctx);

    if (!user) throw new BadRequestException("Invalid email or password");

    const _user = _.pick(user, [
      "id",
      "email",
      "userName",
      "firstName",
      "lastName",
      "role",
      "createdAt",
    ]) as TokenUser;

    const isValid = await comparePassword(user.password, loginDTO.password);
    if (!isValid) {
      throw new BadRequestException("Invalid username or password");
    }

    return {
      data: { user: _user, token: this.signToken(_user, ctx) },
      msg: "user loggedIn successfully",
    };
  }

  async signupUser(
    signupDTO: SignupDTO,
    ctx: RequestContext
  ): Promise<ServiceResponse<LoginAndSignUpDataResp>> {
    this.cacheService.setRedisClient(ctx.cache);
    const { email, phone } = signupDTO;
    const signedUpWith = email ?? phone;

    const { cache } = await this.otpService.getCachedOtp({ email, phone }, ctx);
    if (!cache?.isVerified)
      throw new BadRequestException("Please verify otp before signup");

    const userRepository = ctx.db.main.getRepository(User);

    const condition = email ? { email } : { phone };
    const user = await this.userService.getUser(
      { ...condition, userName: signupDTO.userName },
      ctx
    );

    if (user)
      throw new BadRequestException(
        "Email, phone number, or username is already registered"
      );

    signupDTO.password = await hashPassword(signupDTO.password);
    const signupUser = { ...signupDTO } as User;
    signupUser.createdBy = ctx.tenant.id;
    signupUser.signedUpWith = signedUpWith;

    const cUser = await userRepository.save(signupUser);

    const _user: TokenUser = _.pick(cUser, [
      "id",
      "email",
      "userName",
      "firstName",
      "lastName",
      "createdAt",
    ]);

    return {
      data: { user: _user, token: this.signToken(_user, ctx) },
      msg: "user signedUp successfully",
    };
  }

  async generateOtp(generateOtpDTO: GenerateOtpDTO, ctx: RequestContext) {
    const otp = await this.otpService.generateOtp(generateOtpDTO, ctx);
    if (generateOtpDTO.email) {
      await this.mailSrv.sendRegisterOTP(generateOtpDTO.email, otp);
    }
    return {
      msg: "otp sent successfully",
    };
  }

  async verifyOtp(verifyOtpOtpDTO: VerifyOtpOtpDTO, ctx: RequestContext) {
    await this.otpService.verifyOtp(verifyOtpOtpDTO, ctx);
    return {
      msg: "otp verified successfully",
    };
  }

  async generateUserName(
    generateUserNameDto: GenerateUserNameDTO,
    ctx: RequestContext
  ): Promise<ServiceResponse<string>> {
    const { email } = generateUserNameDto;
    const user = await this.userService.getUser({ email }, ctx);
    if (user) throw new BadRequestException("This is email occupied");
    const userName = generateFromEmail(email, 4);
    return userName;
  }

  async validateUserName(
    validateUserNameDTO: ValidateUserNameDTO,
    ctx: RequestContext
  ): Promise<ServiceResponse<null>> {
    const { userName } = validateUserNameDTO;
    const user = await this.userService.getUser({ userName }, ctx);
    if (user) throw new BadRequestException("This is email occupied");
    return {
      msg: "This username is valid",
    };
  }

  private signToken(user: TokenUser, ctx: RequestContext): string {
    const tokenPayload = {
      user,
      tenant: _.pick(ctx.tenant, ["id", "name", "accountId"]),
    };

    return this.jwtService.sign(tokenPayload);
  }
}
