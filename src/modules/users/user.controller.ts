import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Inject,
} from "@nestjs/common";
import { REQUEST } from "@nestjs/core";
import { UserService } from "./servcies/user.service";
import AllowUnauthorizedRequest from "../../common/decorator/allow.unauthorized.request";
import {
  ApiBearerAuth,
  ApiHeader,
  ApiOperation,
  ApiQuery,
  ApiResponse,
} from "@nestjs/swagger";
import { ForgetPasswordDTO } from "./dto/forget-password.dto";
import { ResetPasswordDTO } from "./dto/reset-password.dto";
import { ServiceResponse } from "src/common/types/request-response.type";
import { UpdateUserDto } from "./dto/update.dto";
import { User } from "./entities/user.entity";
import { UpdatePasswordDto } from "./dto/update-password.dto";
import { TenantContext } from "src/common/decorator/tenant.decorator";
import { RequestContext } from "src/common/dto/db";

@Controller("users")
@ApiHeader({
  name: "x-account-id",
  description: "Account ID to identify tenant or context",
  required: false,
})
export class UserController {
  constructor(
    private readonly userService: UserService,
    @Inject(REQUEST) private readonly request
  ) {}

  @Get("by-id")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get user by ID or email" })
  @ApiQuery({ name: "id", required: false, type: String })
  @ApiQuery({ name: "email", required: false, type: String })
  @ApiResponse({ status: 200 })
  async getUser(
    @Query("id") id: string,
    @Query("email") email: string,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<User>> {
    return this.userService.getUserById(id, email, ctx);
  }

  @Patch("update")
  @ApiBearerAuth()
  @ApiOperation({ summary: "update user details" })
  @ApiResponse({ status: 200 })
  async update(
    @Body() body: UpdateUserDto,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<User>> {
    const user = await this.userService.update(body, ctx);
    return {
      data: user,
    };
  }

  @Patch("activate/:id")
  @ApiBearerAuth()
  async activateUser(
    @Param("id") userId: string,
    @TenantContext() ctx: RequestContext
  ) {
    return this.userService.activateUser(userId, ctx);
  }

  @Patch("deactivate/:id")
  @ApiBearerAuth()
  async deactivateUser(
    @Param("id") userId: string,
    @TenantContext() ctx: RequestContext
  ) {
    return this.userService.deactivateUser(userId, ctx);
  }

  @Post("update-password")
  @ApiBearerAuth()
  async updatePassword(
    @Body() updatePasswordDto: UpdatePasswordDto,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<boolean>> {
    return this.userService.updatePassword(updatePasswordDto, ctx);
  }

  @Post("forgot-password")
  @AllowUnauthorizedRequest()
  async forgotPassword(
    @Body() forgetPasswordDTO: ForgetPasswordDTO,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<{ undefined }>> {
    await this.userService.forgotPassword(forgetPasswordDTO, ctx);
    return {
      msg: "Forget password otp request successful",
      data: undefined,
    };
  }

  @Post("reset-password")
  @AllowUnauthorizedRequest()
  async resetPassword(
    @Body() resetPasswordDTO: ResetPasswordDTO,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<boolean>> {
    return this.userService.resetPassword(resetPasswordDTO, ctx);
  }
}
