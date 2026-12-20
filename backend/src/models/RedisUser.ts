import { RedisModel, type RedisDocument } from "redis-orm-lite";

export interface SocketUserEntry extends RedisDocument {
  userId: string;
  socketId: string;
}

export const RedisUser = new RedisModel<SocketUserEntry>("RedisUser");
export default RedisUser;
