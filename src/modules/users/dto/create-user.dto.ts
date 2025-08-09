import {
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Length,
  IsIn,
  IsNumber,
  Min,
  IsNotEmpty,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateUserDTO {
  @ApiProperty({ description: "User first name", example: "John" })
  @IsNotEmpty()
  @IsString({ message: "First name must be a string" })
  @Length(1, 50, { message: "First name must be between 1 and 50 characters" })
  firstName: string;

  @ApiProperty({ description: "User last name", example: "Doe" })
  @IsNotEmpty()
  @IsString({ message: "Last name must be a string" })
  @Length(1, 50, { message: "Last name must be between 1 and 50 characters" })
  lastName: string;

  @ApiPropertyOptional({
    description: "User gender",
    example: "male",
    enum: ["male", "female", "other"],
  })
  @IsOptional()
  @IsIn(["male", "female", "other"], {
    message: "Gender must be one of: male, female, other",
  })
  gender?: string;

  @ApiProperty({
    description: "User email address",
    example: "john.doe@example.com",
  })
  @IsNotEmpty()
  @IsEmail({}, { message: "Email must be a valid email address" })
  email: string;

  @ApiProperty({
    description: "User phone number (E.164 format)",
    example: "+1234567890",
  })
  @IsNotEmpty()
  @Matches(/^\+\d{7,15}$/, {
    message: "Phone must be in international format (e.g., +1234567890)",
  })
  phone: string;

  @ApiProperty({
    description: "Role ID assigned to the user",
    example: "8a9c19b4-1d8e-4e2b-b78f-8b723fcd8bfa",
  })
  @IsNotEmpty()
  @IsUUID("4", { message: "Role ID must be a valid UUID v4" })
  roleId: string;

  @ApiPropertyOptional({
    description: "Token expiration time in seconds",
    example: 3600,
    minimum: 60,
  })
  @IsOptional()
  @IsNumber({}, { message: "Token expiry must be a number" })
  @Min(60, { message: "Token expiry must be at least 60 seconds" })
  tokenExpiryInSeconds?: number;
}
