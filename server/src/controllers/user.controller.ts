import { Request, Response } from "express";
import * as userService from "../services/user.service";

export const listUsers = async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId;
        const users = await userService.listUsers(userId);
        const usersData = users.map((user) => ({
            user: {
                email: user.email,
                fullName: user.fullName,
                receiverId: user._id.toString(),
            },
        }));
        return res.status(200).json(usersData);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
};
