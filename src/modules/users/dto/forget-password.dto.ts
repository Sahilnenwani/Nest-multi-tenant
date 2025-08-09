import { IsEmail, IsOptional } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class ForgetPasswordDTO {
  @ApiPropertyOptional({
    description: "User email address",
    example: "john.doe@example.com",
  })
  @IsOptional()
  @IsEmail({}, { message: "Email must be a valid email address" })
  email: string;

  @ApiPropertyOptional({
    description: "User phone number (E.164 format)",
    example: "+1234567890",
  })
  @IsOptional()
  //   @Matches(/^\+\d{7,15}$/, {
  //     message: "Phone must be in international format (e.g., +1234567890)",
  //   })
  phone: string;
}
