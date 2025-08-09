import { Controller, Post, Body, Inject, HttpStatus } from "@nestjs/common";
import { REQUEST } from "@nestjs/core";
import { Request } from "express";
import { AuthService } from "./auth.service";
import { LoginUserDTO } from "./dto/login-user.dto";
import { SignupDTO } from "./dto/signup-user.dto";
import AllowUnauthorizedRequest from "../../common/decorator/allow.unauthorized.request";
import { ApiHeader, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { GenerateOtpDTO, VerifyOtpOtpDTO } from "./dto/otp.dto";
import { GenerateUserNameDTO, ValidateUserNameDTO } from "./dto/username.dto";
import { ServiceResponse } from "src/common/types/request-response.type";
import { LoginAndSignUpDataResp } from "./types/response.types";
import { AuthResponseDTO } from "./dto/login-response.dto";
import { TenantContext } from "src/common/decorator/tenant.decorator";
import { RequestContext } from "src/common/dto/db";

@Controller("auth")
@AllowUnauthorizedRequest()
@ApiHeader({
  name: "x-account-id",
  description: "Account ID to identify tenant or context",
  required: false,
})
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @Inject(REQUEST) private readonly request: Request
  ) {}

  @Post("login")
  @ApiOperation({ summary: "User login" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "User successfully logged in.",
    type: AuthResponseDTO,
  })
  async loginUser(
    @Body() loginUserDTO: LoginUserDTO,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<LoginAndSignUpDataResp>> {
    return await this.authService.loginUser(loginUserDTO, ctx);
  }

  @Post("signup")
  @ApiOperation({ summary: "User signup" })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "User successfully signed up.",
    type: AuthResponseDTO,
  })
  async signUp(
    @Body() signupDTO: SignupDTO,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<LoginAndSignUpDataResp>> {
    return this.authService.signupUser(signupDTO, ctx);
  }

  @Post("generate-otp")
  @ApiOperation({ summary: "Generate OTP for user" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "OTP generated successfully.",
  })
  async generateOtp(
    @Body() generateOtpDTO: GenerateOtpDTO,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<{ otp: string }>> {
    return this.authService.generateOtp(generateOtpDTO, ctx);
  }

  @Post("verify-otp")
  @ApiOperation({ summary: "Verify OTP for user" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "OTP verified successfully.",
  })
  async verifyOtp(
    @Body() verifyOtpOtpDTO: VerifyOtpOtpDTO,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<null>> {
    return this.authService.verifyOtp(verifyOtpOtpDTO, ctx);
  }

  @Post("generate-username")
  @ApiOperation({ summary: "Generate username for user" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "username generated successfully.",
  })
  async generateUserName(
    @Body() generateUserNameDTO: GenerateUserNameDTO,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<string>> {
    return this.authService.generateUserName(generateUserNameDTO, ctx);
  }

  @Post("validate-username")
  @ApiOperation({ summary: "Validate username" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "username Validated successfully.",
  })
  async validateUserName(
    @Body() validateUserNameDTO: ValidateUserNameDTO,
    @TenantContext() ctx: RequestContext
  ): Promise<ServiceResponse<null>> {
    return this.authService.validateUserName(validateUserNameDTO, ctx);
  }
}
