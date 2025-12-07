import {Users} from "../models/Users";

export const listUsers = async (excludeUserId?: string) => {
    const query = excludeUserId ? { _id: { $ne: excludeUserId } } : {};
    const users = await Users.find(query).select("-password");
    return users;
};

export const getUserById = async (id: string) => {
    return Users.findById(id).select("-password");
};
