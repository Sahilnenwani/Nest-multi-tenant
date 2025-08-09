import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsString, IsEmail, IsNotEmpty, IsOptional } from "class-validator";

export class LoginUserDTO {
  @ApiPropertyOptional({
    description: "User email address",
    example: "user@example.com",
  })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({
    description: "Phone number of the user.",
    example: "+1234567890",
    required: false,
  })
  @IsOptional()
  // @IsPhoneNumber()
  phone?: string;

  @ApiProperty({ description: "User password", example: "password123" })
  @IsString()
  @IsNotEmpty()
  password: string;
}
