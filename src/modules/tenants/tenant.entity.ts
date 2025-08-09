import {
  Entity,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DatabaseType,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Status } from "../../common/enum/common.enum";

@Entity({ name: "tenants" })
export class Tenant {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: "name", type: "text", unique: true })
  name: string;

  @Column({ name: "account_id", type: "text" })
  accountId: string;

  @Column({ default: Status.ACTIVE })
  status: Status;

  @Column({ name: "database_type", type: "text", nullable: true })
  databaseType: DatabaseType;

  @Column({ name: "database_host", type: "text", nullable: true })
  databaseHost: string;

  @Column({ name: "database_port", type: "int", nullable: true })
  databasePort: number;

  @Column({ name: "database_name", type: "text", nullable: true })
  databaseName: string;

  @Column({ name: "database_username", type: "text", nullable: true })
  databaseUsername: string;

  @Column({ name: "database_password", type: "text", nullable: true })
  databasePassword: string;

  @Column({ name: "read_database_host", type: "text", nullable: true })
  readDatabaseHost: string;

  @Column({ name: "read_database_port", type: "int", nullable: true })
  readDatabasePort: number;

  @Column({ name: "read_database_name", type: "text", nullable: true })
  readDatabaseName: string;

  @Column({ name: "read_database_username", type: "text", nullable: true })
  readDatabaseUsername: string;

  @Column({ name: "read_database_password", type: "text", nullable: true })
  readDatabasePassword: string;

  @Column({ name: "cache_host", type: "text", nullable: true })
  cacheHost: string;

  @Column({ name: "cache_port", type: "int", nullable: true })
  cachePort: number;

  @Column({ name: "cache_password", type: "text", nullable: true })
  cachePassword: string;

  @Column({ name: "cache_type", type: "text", nullable: true })
  cacheType: string;

  @Column({ name: "logo", type: "text", nullable: true })
  logo: string;

  @Column({ name: "parent_company_logo", type: "text", nullable: true })
  parentCompanyLogo: string;

  @Column({ name: "duns_number", type: "text", nullable: true })
  dunsNumber: string;

  @CreateDateColumn({
    name: "created_at",
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamp", nullable: true })
  updatedAt: Date | null;

  @Column({ name: "deleted_at", type: "timestamp", nullable: true })
  deletedAt: Date | null;
}
