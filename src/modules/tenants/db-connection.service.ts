import { BadRequestException, Injectable } from "@nestjs/common";
import { DataSource, DataSourceOptions } from "typeorm";
import { TenantService } from "./tenant.service";
import { createClient, RedisClientType } from "redis";
import { Tenant } from "./tenant.entity";
import { User } from "../users/entities/user.entity";

/* eslint-disable @typescript-eslint/no-empty-object-type */
type RedisClientMapType = Map<string, RedisClientType<{}, {}, {}>>;

/* eslint-disable  @typescript-eslint/no-explicit-any */
type TenantConnectionInfo = {
  tenant: any;
  mainDb: DataSource;
  readDb: DataSource;
};

@Injectable()
export class TenantDbConnectionService {
  private tenantDbConnections: Map<string, TenantConnectionInfo> = new Map();
  private tenantRedisConnections: RedisClientMapType = new Map();

  constructor(private readonly tenantService: TenantService) {}

  async getDBConnection(accountId: string): Promise<TenantConnectionInfo> {
    if (this.tenantDbConnections.has(accountId))
      return this.tenantDbConnections.get(accountId);

    const tenant: Tenant = await this.tenantService.findTenantByAccountId(
      accountId
    );
    if (!tenant) throw new BadRequestException("Tenant not found");
    const dataSourceOptions: DataSourceOptions = {
      type: "postgres",
      host: tenant.databaseHost,
      port: tenant.databasePort,
      username: tenant.databaseUsername,
      password: tenant.databasePassword,
      database: tenant.databaseName,
      entities: [User],
      synchronize: true,
      logging: true,
    };

    const tenantDataSource = new DataSource(dataSourceOptions);
    await tenantDataSource.initialize();

    const _tenant = (({ id, accountId, name, cacheHost, cachePort }) => ({
      id,
      accountId,
      name,
      cacheHost,
      cachePort,
    }))(tenant);

    const tenantConnection = {
      tenant,
      mainDb: tenantDataSource,
      readDb: tenantDataSource,
    };
    this.tenantDbConnections.set(accountId, tenantConnection);

    return {
      tenant: _tenant,
      mainDb: tenantDataSource,
      readDb: tenantDataSource,
    };
  }

  async getRedisConnection(
    tenant: Tenant
  ): Promise<RedisClientType<{}, {}, {}>> {
    if (this.tenantRedisConnections.has(tenant.accountId)) {
      const existingClient = this.tenantRedisConnections.get(tenant.accountId);

      if (existingClient && existingClient.isOpen) return existingClient;
      else this.tenantRedisConnections.delete(tenant.accountId);
    }
    const redisClient = createClient({
      url: `redis://${tenant.cacheHost}:${tenant.cachePort}`,
      password: tenant.cachePassword ?? undefined,
      socket: {
        reconnectStrategy: false,
      },
    });

    try {
      await redisClient.connect();

      redisClient.on("error", (err) => {
        console.error(`Redis error for tenant ${tenant.accountId}:`, err);
      });

      redisClient.on("end", () => {
        console.warn(
          `Redis client disconnected for tenant ${tenant.accountId}`
        );
        this.tenantRedisConnections.delete(tenant.accountId);
        redisClient.disconnect();
      });
      this.tenantRedisConnections.set(tenant.accountId, redisClient);
      return redisClient;
    } catch (error) {
      throw new Error(
        `Failed to connect to Redis for tenant ${tenant.accountId}: ${error.message}`
      );
    }
  }

  async closeTenantConnection(tenantId: string): Promise<void> {
    const dbConnection = this.tenantDbConnections.get(tenantId);
    if (dbConnection) {
      await dbConnection.mainDb.destroy();
      await dbConnection.readDb.destroy();
      this.tenantDbConnections.delete(tenantId);
    }

    const redisConnection = this.tenantRedisConnections.get(tenantId);
    if (redisConnection) {
      await redisConnection.quit();
      this.tenantRedisConnections.delete(tenantId);
    }
  }

  async closeAllConnections(): Promise<void> {
    for (const [tenantId, dbConnection] of this.tenantDbConnections.entries()) {
      await dbConnection.mainDb.destroy();
      await dbConnection.readDb.destroy();
      this.tenantDbConnections.delete(tenantId);
    }

    for (const [
      tenantId,
      redisConnection,
    ] of this.tenantRedisConnections.entries()) {
      await redisConnection.quit();
      this.tenantRedisConnections.delete(tenantId);
    }
  }
}
