import Messages from "../models/Messages";

export const createMessage = async (conversationId: string, senderId: string, message: string) => {
    const newMessage = new Messages({ conversationId, senderId, message });
    await newMessage.save();
    return newMessage;
};

export const getMessagesForConversation = async (conversationId: string) => {
    return Messages.find({ conversationId });
};
