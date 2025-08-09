import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsIn, IsOptional, IsString, Matches } from "class-validator";

export class UpdateUserDto {
  @ApiPropertyOptional({
    description: "The user's name",
    example: "John Doe",
    type: String,
  })
  @IsOptional()
  @IsString()
  fullName?: string;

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
  @IsOptional()
  @IsEmail({}, { message: "Email must be a valid email address" })
  email: string;

  @ApiProperty({
    description: "User phone number (E.164 format)",
    example: "+1234567890",
  })
  @IsOptional()
  @Matches(/^\+\d{7,15}$/, {
    message: "Phone must be in international format (e.g., +1234567890)",
  })
  phone: string;

  @ApiPropertyOptional({
    description: "image name of user uploaded",
    example: "img12.png",
  })
  @IsOptional()
  @IsString()
  avatar?: string;
}
