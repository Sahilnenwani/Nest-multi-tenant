import { Tenant } from "src/modules/tenants/tenant.entity";
import { User } from "src/modules/users/entities/user.entity";

export type TokenUser = Pick<
  User,
  "userName" | "email" | "firstName" | "lastName" | "id" | "createdAt"
>;
type TokenTenant = Pick<Tenant, "id" | "name" | "accountId">;

export type TokenPayload = {
  user: TokenUser;
  tenant: TokenTenant;
};
