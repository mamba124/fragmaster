import Redis from "ioredis";
import { config } from "../config";

export const redis = new Redis(config.redis.url, {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});

redis.on("error", (err) => {
  console.error("Redis error:", err.message);
});

export const SESSION_PREFIX = "session:";
export const RATE_LIMIT_PREFIX = "rl:";
export const AI_CACHE_PREFIX = "ai:";

export async function setSession(userId: string, refreshToken: string, ttlSeconds = 30 * 24 * 3600) {
  await redis.setex(`${SESSION_PREFIX}${refreshToken}`, ttlSeconds, userId);
}

export async function getSession(refreshToken: string): Promise<string | null> {
  return redis.get(`${SESSION_PREFIX}${refreshToken}`);
}

export async function deleteSession(refreshToken: string) {
  await redis.del(`${SESSION_PREFIX}${refreshToken}`);
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const val = await redis.get(key);
  return val ? JSON.parse(val) : null;
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 300) {
  await redis.setex(key, ttlSeconds, JSON.stringify(value));
}
