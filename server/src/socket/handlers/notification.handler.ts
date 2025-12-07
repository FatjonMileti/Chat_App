import { Server, Socket } from "socket.io";
import { RedisUser } from "../../models/RedisUser";

export default function registerNotificationHandlers(io: Server, socket: Socket) {
    socket.on("sendNotification", async ({ senderName, receiverId }: any) => {
        try {
            const receiver = await RedisUser.find({ userId: receiverId });
            if (!receiver) return;
            io.to(receiver[0].socketId).emit("getNotification", { senderName });
        } catch (err) {
            console.error("Notification handler error:", err);
        }
    });
}
