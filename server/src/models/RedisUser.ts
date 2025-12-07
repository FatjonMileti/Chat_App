import { RedisModel } from "redis-orm-lite";

export interface IRedisUser {
  id?: string;
  userId: string;
  socketId: string;
}

export const RedisUser = new RedisModel<IRedisUser>("RedisUser");
export default RedisUser;
