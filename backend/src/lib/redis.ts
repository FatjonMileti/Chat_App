import { connectRedis } from "redis-orm-lite";
import dotenv from "dotenv";

dotenv.config();

let redisConnected = false;

export const isRedisConnected = (): boolean => redisConnected;

export const initRedis = async (): Promise<boolean> => {
  const { REDIS_HOST, REDIS_PORT, REDIS_USERNAME, REDIS_PASSWORD } = process.env;

  if (!REDIS_HOST || !REDIS_PORT) {
    console.warn(
      "Redis>> REDIS_HOST or REDIS_PORT not configured; falling back to in-memory socket tracking"
    );
    redisConnected = false;
    return false;
  }

  try {
    let redisUrl = "redis://";
    if (REDIS_USERNAME && REDIS_PASSWORD) {
      redisUrl += `${encodeURIComponent(REDIS_USERNAME)}:${encodeURIComponent(REDIS_PASSWORD)}@`;
    } else if (REDIS_PASSWORD) {
      redisUrl += `:${encodeURIComponent(REDIS_PASSWORD)}@`;
    }

    redisUrl += `${REDIS_HOST}:${REDIS_PORT}`;
    await connectRedis(redisUrl);
    redisConnected = true;
    console.log("Redis>> Connected");
    return true;
  } catch (err) {
    redisConnected = false;
    const message = err instanceof Error ? err.message : String(err);
    console.error("Redis>> connection error (falling back to in-memory socket tracking):", message);
    return false;
  }
};
