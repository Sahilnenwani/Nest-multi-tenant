import {
  IsOptional,
  IsEmail,
  IsPhoneNumber,
  IsNotEmpty,
  Length,
  IsString,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class GenerateOtpDTO {
  @ApiPropertyOptional({
    description: "User email address (optional if using phone)",
    example: "john.doe@example.com",
  })
  @IsOptional()
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    description: "User phone number (optional if using email)",
    example: "923001112233",
  })
  @IsOptional()
  @IsPhoneNumber()
  phone: string;
}

export class VerifyOtpOtpDTO {
  @ApiPropertyOptional({
    description: "User email address (optional if using phone)",
    example: "john.doe@example.com",
  })
  @IsOptional()
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    description: "User phone number (optional if using email)",
    example: "923001112233",
  })
  @IsOptional()
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({
    description: "otp of 6 digits",
    example: "abc123",
  })
  @IsNotEmpty()
  @Length(6, 6)
  @IsString()
  otp: string;
}
