import { Server, Socket } from "socket.io";
import {Users} from "../../models/Users";
import { RedisUser } from "../../models/RedisUser";

export default function registerMessageHandlers(io: Server, socket: Socket) {
    socket.on("sendMessage", async ({ senderId, receiverId, message, conversationId }: any) => {
        try {
            const sender = await Users.findById(senderId);
            if (!sender) return;

            const userData = {
                id: sender._id.toString(),
                fullName: sender.fullName,
                email: sender.email,
            };

            // Find receiver socket in Redis
            const receiver = await RedisUser.find({ userId: receiverId });
            const senderSocket = await RedisUser.find({ userId: senderId });

            const targetSockets = [receiver?.[0]?.socketId, senderSocket?.[0]?.socketId].filter(Boolean);

            targetSockets.forEach((sid: string) => {
                io.to(sid).emit("getMessage", {
                    senderId,
                    receiverId,
                    conversationId,
                    message,
                    user: userData,
                });
            });
        } catch (err) {
            console.error("Message handler error:", err);
        }
    });
}
