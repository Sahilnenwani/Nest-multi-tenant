import { DatabaseType } from "typeorm";
import {
  IsOptional,
  IsString,
  IsNumber,
  IsNotEmpty,
  IsEnum,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Database } from "../tenant.types";

export class CreateTenantDTO {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  accountId: string;

  @ApiPropertyOptional({ enum: Database })
  @IsOptional()
  @IsString()
  @IsEnum(Database)
  databaseType: DatabaseType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  databaseHost: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  databasePort: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  databaseName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  databaseUsername: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  databasePassword: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cacheHost: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  cachePort: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cachePassword: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cacheType: string;
}
