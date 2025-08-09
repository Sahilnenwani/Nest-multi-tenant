import { TokenUser } from "./token.types";

export type LoginAndSignUpDataResp = {
  user: TokenUser;
  token: string;
};
