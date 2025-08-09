import { PartialType } from "@nestjs/mapped-types";
import { CreateTenantDTO } from "./create-tenant.dto";
import { IsUUID, IsNotEmpty } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class UpdateTenantDTO extends PartialType(CreateTenantDTO) {
  @ApiProperty()
  @IsNotEmpty()
  @IsUUID()
  id: string;
}
