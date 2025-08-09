import { ApiProperty } from "@nestjs/swagger";
import { MetaResponse } from "./meta-response.args";

export class BaseResponseDto<T> {
  @ApiProperty({
    description: "Response data",
  })
  data: T;

  @ApiProperty({
    description: "Additional metadata (nullable)",
    example: null,
    nullable: true,
  })
  meta: MetaResponse;

  @ApiProperty({
    description: "Response message",
    example: "Distance graph retrieved successfully",
    type: String,
  })
  msg: string;

  @ApiProperty({
    description: "Success status",
    example: true,
    type: Boolean,
  })
  success: boolean;
}
