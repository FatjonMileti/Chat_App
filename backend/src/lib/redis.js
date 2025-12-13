import { connectRedis } from "redis-orm-lite";

import dotenv from "dotenv";
dotenv.config();

export const initRedis = async () => {
  try {
    const {REDIS_HOST, REDIS_PORT, REDIS_USERNAME, REDIS_PASSWORD} = process.env;
    let redisUrl = "redis://";
    if(REDIS_USERNAME && REDIS_PASSWORD) {
      redisUrl += `${REDIS_USERNAME}:${REDIS_PASSWORD}@`;
    } else if(REDIS_PASSWORD) {
      redisUrl += `${REDIS_PASSWORD}@`;
    }

    redisUrl += `${REDIS_HOST}:${REDIS_PORT}`;
    await connectRedis(redisUrl);
    console.log("Redis>> Connected");
  } catch (err) {
    console.error("Redis>> connection error", err);
  }
};