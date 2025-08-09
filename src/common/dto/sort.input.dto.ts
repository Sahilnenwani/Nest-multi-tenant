import { ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  ArrayMinSize,
  IsObject,
} from "class-validator";

export enum SortDirection {
  ASC = "ASC",
  DESC = "DESC",
}

export class SortCondition {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  field?: string;

  @ApiPropertyOptional({ enum: SortDirection })
  @IsEnum(SortDirection)
  @IsOptional()
  direction?: SortDirection;
}

export class SortInput {
  @ApiPropertyOptional({ type: [SortCondition], nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsObject({ each: true })
  sort?: SortCondition[];
}
