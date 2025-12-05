import { RedisModel } from "redis-orm-lite";

export interface IRedisUser {
  id?: string;
  userId: string;
  socketId: string;
}

class RedisUserModel extends RedisModel<IRedisUser> {
  constructor() {
    super("users");
  }
}

export const RedisUser = new RedisUserModel();
