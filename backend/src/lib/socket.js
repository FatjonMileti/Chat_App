import { Server } from "socket.io";
import http from "http";
import express from "express";
import { addSocketUser, findSocketUserByUserId, getAllSocketUsers, removeSocketUserByUserId } from "../sevices/socket-user.service.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
});

export async function getReceiverSocketId(userId) {
  const receiverSocket = await findSocketUserByUserId(userId);
  return receiverSocket?.socketId;
}

io.on("connection", async (socket) => {
  console.log("A user connected", socket.id);

  const userId = socket.handshake.query.userId;
  if (userId) await addSocketUser(userId, socket.id);

  const onlineUsers = await getAllSocketUsers();
  const onlineUserIds = onlineUsers.map((user) => user.userId);
  
  
  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", onlineUserIds)

  // TYPING EVENTS
  socket.on("typing", async ({ receiverId }) => {
    const receiverSocketId = await getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userTyping", { userId });
    }
  });

  socket.on("stopTyping", async ({ receiverId }) => {
    const receiverSocketId = await getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("userStopTyping", { userId });
    }
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);
    removeSocketUserByUserId(userId);
    io.emit("getOnlineUsers", onlineUsers);
  });
});

export { io, app, server };
