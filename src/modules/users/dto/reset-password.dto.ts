import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ResetPasswordDTO {
  @ApiPropertyOptional({
    description: "User email address",
    example: "john.doe@example.com",
  })
  @IsOptional()
  @IsEmail({}, { message: "Email must be a valid email address" })
  email?: string;

  @ApiPropertyOptional({
    description: "User phone number (E.164 format)",
    example: "+1234567890",
  })
  @IsOptional()
  //   @Matches(/^\+\d{7,15}$/, {
  //     message: "Phone must be in international format (e.g., +1234567890)",
  //   })
  phone?: string;

  @ApiProperty({ description: "User password", example: "password123" })
  @IsString()
  @IsNotEmpty()
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)",
  })
  password: string;

  @ApiProperty({
    description: "otp of 6 digits",
    example: "abc123",
  })
  @IsNotEmpty()
  @Length(6, 6)
  @IsString()
  otp: string;
}
