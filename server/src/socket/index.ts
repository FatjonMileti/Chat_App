import { Server } from "socket.io";
import registerUserHandlers from "./handlers/user.handler";
import registerMessageHandlers from "./handlers/message.handler";
import registerNotificationHandlers from "./handlers/notification.handler";

export default function initSocket(httpServer: any) {
    const io = new Server(httpServer, {
        cors: { origin: process.env.CLIENT_URL || "http://localhost:3000" },
    });

    io.on("connection", (socket) => {
        console.log("Socket connected:", socket.id);

        registerUserHandlers(io, socket);
        registerMessageHandlers(io, socket);
        registerNotificationHandlers(io, socket);

        socket.on("disconnect", () => {
            console.log("Socket disconnected:", socket.id);
        });
    });

    return io;
}