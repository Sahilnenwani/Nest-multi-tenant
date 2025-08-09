import { USER_STATUS } from "src/common/enum/common.enum";

export type LoginFilter = {
  email?: string;
  phone?: string;
  status: USER_STATUS;
};
