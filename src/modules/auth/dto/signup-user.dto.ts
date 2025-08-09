import {
  IsString,
  IsEmail,
  IsOptional,
  IsEnum,
  Length,
  IsNotEmpty,
  Matches,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { USER_STATUS } from "src/common/enum/common.enum";

export class SignupDTO {
  @ApiPropertyOptional({
    description: "User email address.",
    example: "john.doe@example.com",
  })
  @IsOptional()
  @IsEmail()
  email: string;

  @ApiProperty({
    description: "unique username for the account",
    example: "John1224",
  })
  @IsNotEmpty()
  @IsString()
  userName: string;

  @ApiPropertyOptional({
    description: "First name of the user.",
    example: "John",
  })
  @IsOptional()
  @IsString()
  firstName: string;

  @ApiPropertyOptional({
    description: "Last name of the user.",
    example: "Doe",
  })
  @IsOptional()
  @IsString()
  lastName: string;

  @ApiProperty({
    description:
      "User password. Must contain at least 8 characters with at least one uppercase letter, one lowercase letter, one number, and one special character.",
    example: "StrongPassword123!",
    minLength: 8,
  })
  @IsNotEmpty()
  @IsString()
  @Length(8, 32)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)",
  })
  password: string;

  @ApiPropertyOptional({
    description: "User gender.",
    example: "Male",
    required: false,
  })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({
    description: "Phone number of the user.",
    example: "+1234567890",
    required: false,
  })
  @IsOptional()
  // @IsPhoneNumber()
  phone?: string;

  @ApiPropertyOptional({
    description: "Status of the user",
    enum: USER_STATUS,
    default: USER_STATUS.ACTIVE,
    required: false,
  })
  @IsOptional()
  @IsEnum(USER_STATUS)
  status: USER_STATUS = USER_STATUS.ACTIVE;
}
