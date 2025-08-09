import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class GenerateUserNameDTO {
  @ApiPropertyOptional({
    description: "User email address.",
    example: "john.doe@example.com",
  })
  @IsOptional()
  @IsEmail()
  email: string;
}

export class ValidateUserNameDTO {
  @ApiProperty({
    description: "unique username for the account",
    example: "John1224",
  })
  @IsNotEmpty()
  @IsString()
  userName: string;
}
