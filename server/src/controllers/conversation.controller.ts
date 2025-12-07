import { Request, Response } from "express";
import * as conversationService from "../services/conversation.service";
import * as userService from "../services/user.service";

export const createConversation = async (req: Request, res: Response) => {
        try {
                const { senderId, receiverId } = req.body;
                const conversation = await conversationService.createConversation(senderId, receiverId);
                return res.status(200).json({ conversationId: conversation._id.toString() });
        } catch (err) {
                console.error(err);
                return res.status(500).json({ message: "Internal server error" });
        }
};

export const getConversations = async (req: Request, res: Response) => {
        try {
                const userId = req.params.userId;
                const conversations = await conversationService.getConversationsForUser(userId);

                const conversationUserData = await Promise.all(
                    conversations.map(async (conversation) => {
                            const receiverId = conversation.members.find((member) => member !== userId);
                            if (!receiverId) return null;
                            const user = await userService.getUserById(receiverId);
                            if (!user) return null;
                            return {
                                    user: { receiverId: user._id.toString(), email: user.email, fullName: user.fullName },
                                    conversationId: conversation._id.toString(),
                            };
                    })
                );

                const filteredData = conversationUserData.filter((i) => i !== null);
                return res.status(200).json(filteredData);
        } catch (err) {
                console.error(err);
                return res.status(500).json({ message: "Internal server error" });
        }
};
