import {
  Entity,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
  Index,
} from "typeorm";
import { USER_STATUS } from "../../../common/enum/common.enum";

@Entity()
export class User {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Index()
  @Column({
    name: "secondary_id",
    generated: "increment",
    unique: true,
  })
  secondaryId: number;

  @Column({ name: "avatar", type: "text", nullable: true })
  avatar?: string;

  @Column({ name: "connected_car_user_id", type: "text", nullable: true })
  connectedCarUserId: string;

  @Index()
  @Column({ type: "text", nullable: true })
  email: string;

  @Index()
  @Column({ name: "user_name", type: "text", nullable: false, unique: true })
  userName: string;

  @Column({ name: "first_name", type: "text", nullable: true })
  firstName: string;

  @Column({ name: "last_name", type: "text", nullable: true })
  lastName: string;

  @Column({ type: "text", nullable: true })
  password: string;

  @Column({ name: "gender", nullable: true })
  gender?: string;

  @Column({ type: "text", nullable: true })
  phone?: string;

  @Column({ name: "signed_up_with", type: "text", nullable: true })
  signedUpWith?: string;

  @Column({ name: "status", default: USER_STATUS.ACTIVE })
  status: USER_STATUS;

  @Column({ name: "token", type: "text", nullable: true })
  token: string | null;

  @Column({ name: "token_expiry", type: "timestamp", nullable: true })
  tokenExpiry: Date | null;

  @Column({ name: "created_by", type: "uuid" })
  createdBy: string;

  @CreateDateColumn({
    name: "created_at",
    type: "timestamp",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamp", nullable: true })
  updatedAt: Date | null;

  @Column({ name: "deleted_at", nullable: true })
  deletedAt: Date | null;
}
