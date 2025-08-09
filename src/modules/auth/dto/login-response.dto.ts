import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsEmail } from "class-validator";

export class UserDTO {
  @ApiProperty({ description: "User unique identifier", example: "abc123" })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    description: "unique username for the account",
    example: "John1224",
  })
  @IsNotEmpty()
  @IsString()
  userName: string;

  @ApiProperty({ description: "User first name", example: "John" })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ description: "User last name", example: "Doe" })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({
    description: "User email address",
    example: "john.doe@example.com",
  })
  @IsEmail()
  email: string;
}

export class AuthResponseDTO {
  @ApiProperty({ description: "Authentication token", example: "abc123token" })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ description: "User details" })
  user: UserDTO;
}
