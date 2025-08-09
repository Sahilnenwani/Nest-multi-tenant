import { UpdateUserDto } from "./dto/update.dto";

export type UpdateUserBody = UpdateUserDto & {
  firstName?: string;
  lastName?: string;
};
