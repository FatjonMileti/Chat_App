import { RedisUser } from "../models/RedisUser";

export const getAllSocketUsers = async () => {
  return RedisUser.find();
};

export const findSocketUserByUserId = async (userId: string) => {
  return RedisUser.find({ userId });
};

export const findSocketUserBySocketId = async (socketId: string) => {
  return RedisUser.find({ socketId });
};

export const addSocketUser = async (userId: string, socketId: string) => {
  return RedisUser.create({ userId, socketId });
};

export const updateSocketUser = async (userId: string, socketId: string) => {
  return RedisUser.updateOne({ userId }, { socketId });
};

export const removeSocketUserByUserId = async (userId: string) => {
  return RedisUser.deleteOne({ userId });
};

export const removeSocketUserBySocketId = async (socketId: string) => {
  return RedisUser.deleteOne({ socketId });
};