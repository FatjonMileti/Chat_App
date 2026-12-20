import { RedisUser, type SocketUserEntry } from "../models/RedisUser.js";
import { isRedisConnected } from "../lib/redis.js";

// In-memory fallback keyed by socketId (supports multiple tabs per user)
const memorySockets = new Map<string, string>();

const getErrorMessage = (err: unknown): string =>
  err instanceof Error ? err.message : String(err);

const getMemoryEntries = (): SocketUserEntry[] =>
  Array.from(memorySockets.entries()).map(([socketId, userId]) => ({
    userId,
    socketId,
  }));

export const getAllSocketUsers = async (): Promise<SocketUserEntry[]> => {
  if (!isRedisConnected()) {
    return getMemoryEntries();
  }
  try {
    return await RedisUser.find();
  } catch (err) {
    console.error("Redis>> getAllSocketUsers failed, using memory fallback:", getErrorMessage(err));
    return getMemoryEntries();
  }
};

export const findSocketUsersByUserId = async (userId: string): Promise<SocketUserEntry[]> => {
  const normalizedUserId = String(userId);
  if (!isRedisConnected()) {
    return getMemoryEntries().filter((entry) => entry.userId === normalizedUserId);
  }
  try {
    const entries = await RedisUser.find();
    return entries.filter((entry) => String(entry.userId) === normalizedUserId);
  } catch (err) {
    console.error(
      "Redis>> findSocketUsersByUserId failed, using memory fallback:",
      getErrorMessage(err)
    );
    return getMemoryEntries().filter((entry) => entry.userId === normalizedUserId);
  }
};

export const findSocketUserByUserId = async (userId: string): Promise<SocketUserEntry | null> => {
  const matches = await findSocketUsersByUserId(userId);
  return matches[0] || null;
};

export const findSocketUserBySocketId = async (
  socketId: string
): Promise<SocketUserEntry | null> => {
  if (!isRedisConnected()) {
    const userId = memorySockets.get(socketId);
    return userId ? { userId, socketId } : null;
  }
  try {
    return await RedisUser.findOne({ socketId });
  } catch (err) {
    console.error(
      "Redis>> findSocketUserBySocketId failed, using memory fallback:",
      getErrorMessage(err)
    );
    const userId = memorySockets.get(socketId);
    return userId ? { userId, socketId } : null;
  }
};

export const addSocketUser = async (userId: string, socketId: string): Promise<SocketUserEntry> => {
  const normalizedUserId = String(userId);
  memorySockets.set(socketId, normalizedUserId);
  if (!isRedisConnected()) {
    return { userId: normalizedUserId, socketId };
  }
  try {
    return await RedisUser.create({ userId: normalizedUserId, socketId });
  } catch (err) {
    console.error(
      "Redis>> addSocketUser failed, stored in memory fallback:",
      getErrorMessage(err)
    );
    return { userId: normalizedUserId, socketId };
  }
};

export const updateSocketUser = async (
  userId: string,
  socketId: string
): Promise<unknown> => {
  const normalizedUserId = String(userId);
  memorySockets.set(socketId, normalizedUserId);
  if (!isRedisConnected()) {
    return { userId: normalizedUserId, socketId };
  }
  try {
    return await RedisUser.updateOne({ userId: normalizedUserId }, { socketId });
  } catch (err) {
    console.error("Redis>> updateSocketUser failed:", getErrorMessage(err));
    return { userId: normalizedUserId, socketId };
  }
};

export const removeSocketUserByUserId = async (userId: string): Promise<void> => {
  const normalizedUserId = String(userId);
  for (const [socketId, uid] of memorySockets.entries()) {
    if (uid === normalizedUserId) memorySockets.delete(socketId);
  }
  if (!isRedisConnected()) return;
  try {
    await RedisUser.deleteOne({ userId: normalizedUserId });
  } catch (err) {
    console.error("Redis>> removeSocketUserByUserId failed:", getErrorMessage(err));
  }
};

export const removeSocketUserBySocketId = async (socketId: string): Promise<void> => {
  memorySockets.delete(socketId);
  if (!isRedisConnected()) return;
  try {
    await RedisUser.deleteOne({ socketId });
  } catch (err) {
    console.error("Redis>> removeSocketUserBySocketId failed:", getErrorMessage(err));
  }
};

export const removeAllSocketUsers = async (): Promise<void> => {
  memorySockets.clear();
  if (!isRedisConnected()) return;
  try {
    await RedisUser.deleteMany({});
  } catch (err) {
    console.error("Redis>> removeAllSocketUsers failed:", getErrorMessage(err));
  }
};
