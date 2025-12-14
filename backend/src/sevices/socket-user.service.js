import { RedisUser } from "../models/RedisUser.js";

export const getAllSocketUsers = async () => {
  return RedisUser.find();
};

export const findSocketUserByUserId = async (userId) => {
  return RedisUser.findOne({ userId });
};

export const findSocketUserBySocketId = async (socketId) => {
  return RedisUser.findOne({ socketId });
};

export const addSocketUser = async (userId, socketId) => {
  return RedisUser.create({ userId, socketId });
};

export const updateSocketUser = async (userId, socketId) => {
  return RedisUser.updateOne({ userId }, { socketId });
};

export const removeSocketUserByUserId = async (userId) => {
  return RedisUser.deleteOne({ userId });
};

export const removeSocketUserBySocketId = async (socketId) => {
  return RedisUser.deleteOne({ socketId });
};

export const  removeAllSocketUsers = async () => {
  return RedisUser.deleteMany({});
}