/* eslint-disable @typescript-eslint/no-empty-object-type */
import { Injectable } from "@nestjs/common";
import { RedisClientType } from "redis";

type RedisStorable = string | number | boolean;

@Injectable()
export class AppCacheService {
  private redisClient: RedisClientType<{}, {}, {}> | null = null;
  constructor() {}

  async setRedisClient(redisClient: RedisClientType<{}, {}, {}>) {
    this.redisClient = redisClient;
  }

  async getCache<T>(key: string): Promise<T | null> {
    const data = await this.redisClient.get(key);
    return data ? JSON.parse(data) : null;
  }

  async setCache<T>(key: string, value: T, ttl: number): Promise<void> {
    await this.redisClient.set(key, JSON.stringify(value), {
      EX: ttl,
    });
  }

  async setHCache<T extends Record<string, RedisStorable>>(
    key: string,
    value: T,
    ttl: number
  ): Promise<void> {
    const flatEntries = Object.entries(value).reduce(
      (acc, [k, v]) => ({ ...acc, [k]: String(v) }),
      {}
    );

    await this.redisClient.hSet(key, flatEntries);
    await this.redisClient.expire(key, ttl);
  }

  async getHCache<T>(key: string): Promise<T | null> {
    const data = await this.redisClient.hGetAll(key);
    if (Object.keys(data).length === 0) return null;

    const parsed = Object.fromEntries(
      Object.entries(data).map(([k, v]) => {
        if (v === "true") return [k, true];
        if (v === "false") return [k, false];
        const num = Number(v);
        return [k, isNaN(num) ? v : num];
      })
    );

    return parsed as T;
  }

  async incrementHCache(
    key: string,
    field: string,
    incrementBy = 1
  ): Promise<number> {
    return await this.redisClient.hIncrBy(key, field, incrementBy);
  }

  async invalidateCache(key: string): Promise<void> {
    await this.redisClient.del(key);
  }
}

/* eslint-disable  @typescript-eslint/no-explicit-any */
const convertDatesToISO = (obj: any): any => {
  if (obj instanceof Date) return obj.toISOString();

  if (Array.isArray(obj)) return obj.map((item) => convertDatesToISO(item));

  if (obj && typeof obj === "object") {
    const newObj: any = {};

    for (const key in obj) {
      if (obj[key] instanceof Date) newObj[key] = obj[key].toISOString();
      else if (typeof obj[key] === "object")
        newObj[key] = convertDatesToISO(obj[key]);
      else newObj[key] = obj[key];
    }
    return newObj;
  }

  return obj;
};

/* eslint-disable  @typescript-eslint/no-explicit-any */
const convertISOToDates = (obj: any): any => {
  if (typeof obj === "string" && !isNaN(Date.parse(obj))) {
    return new Date(obj);
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => convertISOToDates(item));
  }
  if (obj && typeof obj === "object") {
    for (const key in obj) {
      if (typeof obj[key] === "string" && !isNaN(Date.parse(obj[key]))) {
        obj[key] = new Date(obj[key]);
      } else if (typeof obj[key] === "object") {
        convertISOToDates(obj[key]);
      }
    }
  }
  return obj;
};

export function Cacheable(cacheKeyPrefix?: string): MethodDecorator {
  return function (
    target: any,
    propertyKey: string | symbol,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const cacheService = args[1]?.cache;
      if (cacheService) {
        const cacheKey = `${
          cacheKeyPrefix || propertyKey.toString()
        }:${JSON.stringify(args[0])}`;

        const cachedData = await cacheService.get(cacheKey);
        if (cachedData) {
          let parsedData = JSON.parse(JSON.parse(cachedData));
          parsedData = convertISOToDates(parsedData);
          return parsedData;
        }

        const result = await originalMethod.apply(this, args);

        let serializedValue = convertDatesToISO(result);
        serializedValue = JSON.stringify(serializedValue);

        await cacheService.set(
          cacheKey,
          JSON.stringify(serializedValue),
          "EX",
          process.env.CACHE_TTL || 900
        );

        return result;
      } else return await originalMethod.apply(this, args);
    };

    return descriptor;
  };
}
