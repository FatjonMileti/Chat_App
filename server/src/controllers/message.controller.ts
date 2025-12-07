import { Request, Response } from "express";
import * as messageService from "../services/message.service";
import * as conversationService from "../services/conversation.service";
import {Users} from "../models/Users";

export const sendMessage = async (req: Request, res: Response) => {
    try {
        const { conversationId, senderId, message, receiverId = "" } = req.body;

        if (conversationId === "new" && receiverId) {
            const newConversation = await conversationService.createConversation(senderId, receiverId);
            await messageService.createMessage(newConversation._id.toString(), senderId, message);
            return res.status(200).json({ message: "Message sent successfully" });
        }

        if (!conversationId) return res.status(400).json({ message: "Please provide conversationId" });

        await messageService.createMessage(conversationId, senderId, message);
        return res.status(200).json({ message: "Message sent successfully" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const getMessages = async (req: Request, res: Response) => {
    try {
        const conversationId = req.params.conversationId;

        const checkMessages = async (convId: string) => {
            const messages = await messageService.getMessagesForConversation(convId);
            const messageUserData = await Promise.all(
                messages.map(async (msg) => {
                    const user = await Users.findById(msg.senderId);
                    if (!user) return null;
                    return {
                        user: {
                            id: user._id.toString(),
                            email: user.email,
                            fullName: user.fullName,
                        },
                        message: msg.message,
                    };
                })
            );
            const filteredData = messageUserData.filter((i) => i !== null);
            res.status(200).json(filteredData);
        };

        if (conversationId === "new") {
            const senderId = req.query.senderId as string;
            const receiverId = req.query.receiverId as string;
            if (!senderId || !receiverId) return res.status(400).send("Please provide senderId and receiverId");

            const checkConversation = await conversationService.findConversationBetween(senderId, receiverId);
            if (checkConversation.length > 0) {
                await checkMessages(checkConversation[0]._id.toString());
            } else {
                return res.status(200).json([]);
            }
        } else {
            await checkMessages(conversationId);
        }
    } catch (err) {
        console.error("Error", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};
