import { Server, Socket } from "socket.io";
import * as socketUserService from "../../services/socket-user.service";

export default function registerUserHandlers(io: Server, socket: Socket) {
    socket.on("addUser", async (userId: string) => {
        try {
            const allUsers = await socketUserService.getAllSocketUsers();
            const users = allUsers.map((u: any) => ({ userId: u.userId, socketId: u.socketId }));

            const existing = users.find((u) => u.userId === userId);
            if (!existing) {
                await socketUserService.addSocketUser(userId, socket.id);
            } else {
                await socketUserService.updateSocketUser(userId, socket.id);
            }

            const updated = await socketUserService.getAllSocketUsers();
            io.emit(
                "getUsers",
                updated.map((u: any) => ({ userId: u.userId, socketId: u.socketId }))
            );
        } catch (err) {
            console.error("User handler error:", err);
        }
    });

    socket.on("disconnect", async () => {
        try {
            await socketUserService.removeSocketUserBySocketId(socket.id);
            const updated = await socketUserService.getAllSocketUsers();
            io.emit(
                "getUsers",
                updated.map((u: any) => ({ userId: u.userId, socketId: u.socketId }))
            );
        } catch (err) {
            console.error("Disconnect error:", err);
        }
    });
}
