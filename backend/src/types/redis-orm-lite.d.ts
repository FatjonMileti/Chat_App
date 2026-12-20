declare module "redis-orm-lite" {
  export interface RedisQuery {
    [key: string]: unknown;
  }

  export interface RedisDocument {
    [key: string]: unknown;
  }

  export function connectRedis(url: string): Promise<void>;

  export class RedisModel<T extends RedisDocument = RedisDocument> {
    constructor(name: string);
    find(query?: RedisQuery): Promise<T[]>;
    findOne(query: RedisQuery): Promise<T | null>;
    create(data: T): Promise<T>;
    updateOne(query: RedisQuery, update: Partial<T>): Promise<unknown>;
    deleteOne(query: RedisQuery): Promise<unknown>;
    deleteMany(query: RedisQuery): Promise<unknown>;
  }
}
