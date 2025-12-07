import Conversations from "../models/Conversations";

export const createConversation = async (senderId: string, receiverId: string) => {
    const newConversation = new Conversations({ members: [senderId, receiverId] });
    await newConversation.save();
    return newConversation;
};

export const getConversationsForUser = async (userId: string) => {
    return Conversations.find({ members: { $in: [userId] } });
};

export const findConversationBetween = async (a: string, b: string) => {
    return Conversations.find({ members: { $all: [a, b] } });
};
