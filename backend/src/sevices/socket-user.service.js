import { RedisUser } from "../models/RedisUser.js";
import { isRedisConnected } from "../lib/redis.js";

// In-memory fallback keyed by socketId (supports multiple tabs per user)
const memorySockets = new Map();

const getMemoryEntries = () =>
  Array.from(memorySockets.entries()).map(([socketId, userId]) => ({
    userId,
    socketId,
  }));

export const getAllSocketUsers = async () => {
  if (!isRedisConnected()) {
    return getMemoryEntries();
  }
  try {
    return await RedisUser.find();
  } catch (err) {
    console.error("Redis>> getAllSocketUsers failed, using memory fallback:", err.message);
    return getMemoryEntries();
  }
};

export const findSocketUsersByUserId = async (userId) => {
  const normalizedUserId = String(userId);
  if (!isRedisConnected()) {
    return getMemoryEntries().filter((entry) => entry.userId === normalizedUserId);
  }
  try {
    const entries = await RedisUser.find();
    return entries.filter((entry) => String(entry.userId) === normalizedUserId);
  } catch (err) {
    console.error("Redis>> findSocketUsersByUserId failed, using memory fallback:", err.message);
    return getMemoryEntries().filter((entry) => entry.userId === normalizedUserId);
  }
};

export const findSocketUserByUserId = async (userId) => {
  const matches = await findSocketUsersByUserId(userId);
  return matches[0] || null;
};

export const findSocketUserBySocketId = async (socketId) => {
  if (!isRedisConnected()) {
    const userId = memorySockets.get(socketId);
    return userId ? { userId, socketId } : null;
  }
  try {
    return await RedisUser.findOne({ socketId });
  } catch (err) {
    console.error("Redis>> findSocketUserBySocketId failed, using memory fallback:", err.message);
    const userId = memorySockets.get(socketId);
    return userId ? { userId, socketId } : null;
  }
};

export const addSocketUser = async (userId, socketId) => {
  const normalizedUserId = String(userId);
  memorySockets.set(socketId, normalizedUserId);
  if (!isRedisConnected()) {
    return { userId: normalizedUserId, socketId };
  }
  try {
    return await RedisUser.create({ userId: normalizedUserId, socketId });
  } catch (err) {
    console.error("Redis>> addSocketUser failed, stored in memory fallback:", err.message);
    return { userId: normalizedUserId, socketId };
  }
};

export const updateSocketUser = async (userId, socketId) => {
  const normalizedUserId = String(userId);
  memorySockets.set(socketId, normalizedUserId);
  if (!isRedisConnected()) {
    return { userId: normalizedUserId, socketId };
  }
  try {
    return await RedisUser.updateOne({ userId: normalizedUserId }, { socketId });
  } catch (err) {
    console.error("Redis>> updateSocketUser failed:", err.message);
    return { userId: normalizedUserId, socketId };
  }
};

export const removeSocketUserByUserId = async (userId) => {
  const normalizedUserId = String(userId);
  for (const [socketId, uid] of memorySockets.entries()) {
    if (uid === normalizedUserId) memorySockets.delete(socketId);
  }
  if (!isRedisConnected()) return;
  try {
    await RedisUser.deleteOne({ userId: normalizedUserId });
  } catch (err) {
    console.error("Redis>> removeSocketUserByUserId failed:", err.message);
  }
};

export const removeSocketUserBySocketId = async (socketId) => {
  memorySockets.delete(socketId);
  if (!isRedisConnected()) return;
  try {
    await RedisUser.deleteOne({ socketId });
  } catch (err) {
    console.error("Redis>> removeSocketUserBySocketId failed:", err.message);
  }
};

export const removeAllSocketUsers = async () => {
  memorySockets.clear();
  if (!isRedisConnected()) return;
  try {
    await RedisUser.deleteMany({});
  } catch (err) {
    console.error("Redis>> removeAllSocketUsers failed:", err.message);
  }
};