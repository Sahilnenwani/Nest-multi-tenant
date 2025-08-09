import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { User } from "../entities/user.entity";
import { RequestContext } from "../../../common/dto/db";
import { comparePassword, hashPassword } from "../../../common/utils/hash.util";
import { USER_STATUS } from "src/common/enum/common.enum";
import { ForgetPasswordDTO } from "../dto/forget-password.dto";
import { UniversalLoggerService } from "../../helper/universal-logger.service";
import { ResetPasswordDTO } from "../dto/reset-password.dto";
import { MailService } from "../../mail/mail.service";
import { UserQueryService } from "./user.query.service";
import { OtpService } from "../../helper/services/otp.service";
import { UpdateUserBody } from "../user.type";
import { UpdatePasswordDto } from "../dto/update-password.dto";

@Injectable()
export class UserService {
  constructor(
    private readonly universalLoggerService: UniversalLoggerService,
    private readonly mailService: MailService,
    private readonly otpService: OtpService,
    private readonly userQueryService: UserQueryService
  ) {
    this.universalLoggerService.setContext(UserService.name);
  }

  async getUsers(ctx: RequestContext) {
    return this.userQueryService.getUsers(ctx);
  }

  async getUserById(id: string, email, ctx: RequestContext) {
    const filter: { id?: string; email?: string; status: USER_STATUS } = {
      status: USER_STATUS.ACTIVE,
    };

    if (email || id) {
      if (id) {
        filter.id = id;
      } else {
        filter.email = email;
      }
    }
    if (!email && !id) filter.id = ctx.user.id;

    const user = await this.userQueryService.findUser(ctx, filter);
    return user;
  }

  async getUser(
    {
      email,
      status,
      userName,
      phone,
    }: {
      email?: string;
      status?: USER_STATUS;
      userName?: string;
      phone?: string;
    },
    ctx: RequestContext
  ): Promise<User | undefined> {
    if (!email && !userName && !phone)
      throw new BadRequestException("one of email and username required");

    return this.userQueryService.findUser(ctx, {
      email,
      status,
      userName,
      phone,
    });
  }

  async update(body: UpdateUserBody, ctx: RequestContext): Promise<User> {
    const id = ctx.user.id;
    const { email, phone, fullName } = body;
    const user = await this.userQueryService.findUserById(ctx, id);
    if (!user) throw new NotFoundException("User not found");

    if (email || phone) {
      const res = await this.emailOrPhoneExists(ctx, user, email, phone);
      if (res) {
        throw new BadRequestException(
          "Email or phone already exists. Please use a different one."
        );
      }
    }

    if (fullName) {
      const [firstName, lastName] = fullName.split(" ");
      body.firstName = firstName;
      body.lastName = lastName;
      delete body.fullName;
    }

    const updated = await this.userQueryService.updateUser(ctx, id, body);
    if (!updated) throw new BadRequestException("Failed to update user");

    return this.getUserById(id, email, ctx);
  }

  async updatePassword(
    updatePasswordDto: UpdatePasswordDto,
    ctx: RequestContext
  ) {
    const { currentPassword, newPassword } = updatePasswordDto;
    const user = await this.userQueryService.findUserById(ctx, ctx.user.id);
    const isValid = await comparePassword(user.password, currentPassword);
    if (!isValid) {
      throw new BadRequestException(
        "please provide the valid current password"
      );
    }
    const newPasswordHash = await hashPassword(newPassword);

    return await this.userQueryService.updateUser(ctx, ctx.user.id, {
      password: newPasswordHash,
    });
  }

  async emailOrPhoneExists(
    ctx: RequestContext,
    user: User,
    email?: string,
    phone?: string
  ): Promise<boolean> {
    if (!email && !phone) {
      throw new BadRequestException("Email or phone is required");
    }

    const filter: { email?: string; phone?: string } = {};
    if (email && email != user.email) filter.email = email;
    if (phone && phone !== user.phone) filter.phone = phone;
    if (Object.entries(filter).length === 0) {
      return false;
    }

    const resUser = await this.userQueryService.findUser(ctx, filter);
    return !!resUser;
  }

  async forgotPassword(
    forgetPasswordDTO: ForgetPasswordDTO,
    ctx: RequestContext
  ): Promise<boolean> {
    if (!forgetPasswordDTO.email && !forgetPasswordDTO.phone) {
      throw new BadRequestException("Email or phone is required");
    }
    const filter: { email?: string; phone?: string } = {};
    if (forgetPasswordDTO.email) filter.email = forgetPasswordDTO.email;
    if (forgetPasswordDTO.phone) filter.phone = forgetPasswordDTO.phone;
    const user = await this.userQueryService.findUser(ctx, filter);
    if (!user) throw new BadRequestException("User not found");

    const otp = await this.otpService.generateOtp(forgetPasswordDTO, ctx);
    if (forgetPasswordDTO.email) {
      await this.mailService.sendResetUserOTP(forgetPasswordDTO.email, otp);
    }
    return true;
  }

  async resetPassword(resetPasswordDTO: ResetPasswordDTO, ctx: RequestContext) {
    await this.otpService.verifyOtp(resetPasswordDTO, ctx);
    const filter: { email?: string; phone?: string } = {};
    if (resetPasswordDTO.email) filter.email = resetPasswordDTO.email;
    if (resetPasswordDTO.phone) filter.phone = resetPasswordDTO.phone;
    const user = await this.userQueryService.findUser(ctx, filter);
    if (!user) throw new BadRequestException("User not found");

    const data = {
      password: await hashPassword(resetPasswordDTO.password),
    };

    return this.userQueryService.updateUser(ctx, user.id, data);
  }

  async changePassword(
    oldPassword: string,
    newPassword: string,
    ctx: RequestContext
  ) {
    const user = await this.userQueryService.findUserById(ctx, ctx.user.id);

    if (!user) throw new BadRequestException("User not found");
    if (!(await comparePassword(user.password, oldPassword)))
      throw new NotFoundException("Invalid password");

    const data = {
      password: await hashPassword(newPassword),
    };

    return this.userQueryService.updateUser(ctx, user.id, data);
  }

  async activateUser(userId: string, ctx: RequestContext) {
    const user = await this.userQueryService.findUserById(ctx, userId);
    if (!user) throw new NotFoundException("User not found");

    const data = {
      status: USER_STATUS.ACTIVE,
    };

    return this.userQueryService.updateUser(ctx, user.id, data);
  }

  async deactivateUser(userId: string, ctx: RequestContext) {
    const user = await this.userQueryService.findUserById(ctx, userId);
    if (!user) throw new NotFoundException("User not found");

    const data = {
      status: USER_STATUS.INACTIVE,
    };

    return this.userQueryService.updateUser(ctx, user.id, data);
  }

  async validateUserToken(id, token, ctx): Promise<boolean> {
    return this.userQueryService.validateUserToken(ctx, id, token);
  }
}
