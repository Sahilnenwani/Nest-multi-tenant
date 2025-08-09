import { RedisClientType } from "redis"
import { DataSource } from "typeorm"

/* eslint-disable @typescript-eslint/no-empty-object-type */
 
export interface RequestContext {
  db: {
    main: DataSource,
    read: DataSource
  }
  cache: RedisClientType<{}, {}, {}>
  tenant: Tenant,
  authToken: string,
  user: User
}


interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  tenantId: string;
  createdAt: Date;
  role: Role;
}

interface Role {
  id: string;
  name: string;
}

interface Tenant {
  id: string,
  name: string,
  accountId: string
}
