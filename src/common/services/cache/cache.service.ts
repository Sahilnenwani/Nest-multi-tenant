import {
  BadRequestException,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient, RedisClientType } from "redis";

@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private primaryRedis: RedisClientType;
  private clientRedis: Map<string, RedisClientType> = new Map();

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    // Initialize primary Redis client
    this.primaryRedis = createClient({
      url: `redis://${this.configService.get<string>(
        "TS_REDIS_HOST"
      )}:${this.configService.get<string>("TS_REDIS_PORT")}`,
      database: 0,
    });
    await this.primaryRedis.connect();
  }

  async onModuleDestroy() {
    await this.primaryRedis.quit();
    // for (const client of this.tenantRedisClients.values()) {
    //   await client.quit();
    // }
  }

  async getTSCache(accountId: string, key: string): Promise<string | null> {
    try {
      return JSON.parse(
        await this.primaryRedis.get(`TENANT:${accountId}:${key}`)
      );
    } catch (error) {
      console.error(`Failed to Read ${accountId}: ${error.message}`);
    }
  }

  /* eslint-disable @typescript-eslint/no-explicit-any */
  async setTSCache(
    accountId: string,
    key: string,
    value: any,
    ttl = 3600
  ): Promise<void> {
    try {
      const data = JSON.stringify(value);
      await this.primaryRedis.set(`TENANT:${accountId}:${key}`, data, {
        EX: ttl,
      });
    } catch (error) {
      console.error(`Failed to store in tenant Redis: ${error.message}`);
    }
  }

  async invalidateTSCache(accountId: string, key: string): Promise<void> {
    try {
      await this.primaryRedis.del(`TENANT:${accountId}:${key}`);
    } catch (error) {
      console.error(`Failed to invalidate tenant cache: ${error.message}`);
    }
  }

  async getTenantRedisClient(accountId: string): Promise<RedisClientType> {
    if (this.clientRedis.has(accountId)) {
      return this.clientRedis.get(accountId);
    }

    const tenantConfig = await this.primaryRedis.hGetAll(`tenant:${accountId}`);
    if (!tenantConfig || !tenantConfig.redis_host || !tenantConfig.redis_port) {
      throw new BadRequestException(
        `No Redis configuration found for tenant ${accountId}`
      );
    }

    const tenantClient: RedisClientType = createClient({
      url: `redis://${tenantConfig.redis_host}:${tenantConfig.redis_port}`,
    });

    await tenantClient.connect();
    this.clientRedis.set(accountId, tenantClient);
    return tenantClient;
  }

  async getCache(tenantId: string, key: string): Promise<string | null> {
    try {
      const tenantRedis = await this.getTenantRedisClient(tenantId);
      return await tenantRedis.get(`tenant:${tenantId}:cache:${key}`);
    } catch (error) {
      console.error(
        `Falling back to primary Redis for ${tenantId}: ${error.message}`
      );
      return this.primaryRedis.get(`tenant:${tenantId}:cache:${key}`);
    }
  }

  async setCache(
    tenantId: string,
    key: string,
    value: string,
    ttl = 3600
  ): Promise<void> {
    try {
      const tenantRedis = await this.getTenantRedisClient(tenantId);
      await tenantRedis.set(`tenant:${tenantId}:cache:${key}`, value, {
        EX: ttl,
      });
    } catch (error) {
      console.error(
        `Failed to store in tenant Redis. Falling back to primary Redis: ${error.message}`
      );
      await this.primaryRedis.set(`tenant:${tenantId}:cache:${key}`, value, {
        EX: ttl,
      });
    }
  }

  async invalidateCache(tenantId: string, key: string): Promise<void> {
    try {
      const tenantRedis = await this.getTenantRedisClient(tenantId);
      await tenantRedis.del(`tenant:${tenantId}:cache:${key}`);
    } catch (error) {
      console.error(
        `Failed to invalidate tenant cache. Falling back to primary Redis: ${error.message}`
      );
      await this.primaryRedis.del(`tenant:${tenantId}:cache:${key}`);
    }
  }
}
