import { Server } from "socket.io";
import http from "http";
import express from "express";
import jwt from "jsonwebtoken";
import {
  addSocketUser,
  findSocketUserByUserId,
  findSocketUsersByUserId,
  getAllSocketUsers,
  removeSocketUserBySocketId,
} from "../sevices/socket-user.service.js";

const app = express();
const server = http.createServer(app);

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim())
  : true;

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

const parseCookie = (cookieHeader, name) => {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
};

const emitOnlineUsers = async () => {
  const onlineUsers = await getAllSocketUsers();
  const uniqueUserIds = [...new Set(onlineUsers.map((entry) => String(entry.userId)).filter(Boolean))];
  io.emit("getOnlineUsers", uniqueUserIds);
};

export async function getReceiverSocketId(userId) {
  const receiverSocket = await findSocketUserByUserId(userId);
  return receiverSocket?.socketId;
}

export async function getReceiverSocketIds(userId) {
  const receiverSockets = await findSocketUsersByUserId(userId);
  return receiverSockets.map((entry) => entry.socketId).filter(Boolean);
}

// Authenticate Socket.IO connections using the JWT cookie or auth.token
io.use((socket, next) => {
  try {
    let token = parseCookie(socket.handshake.headers?.cookie, "jwt");
    if (!token && socket.handshake.auth?.token) {
      token = socket.handshake.auth.token;
    }

    if (!token) {
      return next(new Error("Unauthorized - No Token Provided"));
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error("Server misconfiguration"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.userId) {
      return next(new Error("Unauthorized - Invalid Token"));
    }

    socket.userId = String(decoded.userId);
    return next();
  } catch (err) {
    return next(new Error("Unauthorized - Invalid or Expired Token"));
  }
});

io.on("connection", async (socket) => {
  const userId = socket.userId;
  console.log("A user connected:", socket.id);

  try {
    await addSocketUser(userId, socket.id);
    await emitOnlineUsers();
  } catch (err) {
    console.error("Socket connection setup error:", err.message);
  }

  // Typing events
  socket.on("typing", async (payload) => {
    try {
      const receiverId = payload?.receiverId;
      if (!receiverId || typeof receiverId !== "string") return;

      const receiverSocketIds = await getReceiverSocketIds(receiverId);
      receiverSocketIds.forEach((socketId) => {
        io.to(socketId).emit("userTyping", { userId });
      });
    } catch (err) {
      console.error("Socket typing handler error:", err.message);
    }
  });

  socket.on("stopTyping", async (payload) => {
    try {
      const receiverId = payload?.receiverId;
      if (!receiverId || typeof receiverId !== "string") return;

      const receiverSocketIds = await getReceiverSocketIds(receiverId);
      receiverSocketIds.forEach((socketId) => {
        io.to(socketId).emit("userStopTyping", { userId });
      });
    } catch (err) {
      console.error("Socket stopTyping handler error:", err.message);
    }
  });

  socket.on("disconnect", async () => {
    console.log("A user disconnected:", socket.id);
    try {
      await removeSocketUserBySocketId(socket.id);
      await emitOnlineUsers();
    } catch (err) {
      console.error("Socket disconnect cleanup error:", err.message);
    }
  });
});

export { io, app, server };
