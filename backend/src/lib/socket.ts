import { Server, type Socket } from "socket.io";
import http from "http";
import express, { type Express } from "express";
import jwt from "jsonwebtoken";
import {
  addSocketUser,
  findSocketUserByUserId,
  findSocketUsersByUserId,
  getAllSocketUsers,
  removeSocketUserBySocketId,
} from "../sevices/socket-user.service.js";
import type { JwtPayload } from "./utils.js";

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

interface TypingPayload {
  receiverId?: unknown;
}

const app: Express = express();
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

const parseCookie = (cookieHeader: string | undefined, name: string): string | null => {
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

const emitOnlineUsers = async (): Promise<void> => {
  const onlineUsers = await getAllSocketUsers();
  const uniqueUserIds = [
    ...new Set(onlineUsers.map((entry) => String(entry.userId)).filter(Boolean)),
  ];
  io.emit("getOnlineUsers", uniqueUserIds);
};

export async function getReceiverSocketId(userId: string): Promise<string | undefined> {
  const receiverSocket = await findSocketUserByUserId(userId);
  return receiverSocket?.socketId;
}

export async function getReceiverSocketIds(userId: string): Promise<string[]> {
  const receiverSockets = await findSocketUsersByUserId(userId);
  return receiverSockets.map((entry) => entry.socketId).filter(Boolean);
}

// Authenticate Socket.IO connections using the JWT cookie or auth.token
io.use((socket: AuthenticatedSocket, next) => {
  try {
    let token = parseCookie(socket.handshake.headers?.cookie, "jwt");
    if (!token && typeof socket.handshake.auth?.token === "string") {
      token = socket.handshake.auth.token;
    }

    if (!token) {
      return next(new Error("Unauthorized - No Token Provided"));
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new Error("Server misconfiguration"));
    }

    const decoded = jwt.verify(token, secret) as JwtPayload;
    if (!decoded?.userId) {
      return next(new Error("Unauthorized - Invalid Token"));
    }

    socket.userId = String(decoded.userId);
    return next();
  } catch {
    return next(new Error("Unauthorized - Invalid or Expired Token"));
  }
});

io.on("connection", async (socket: AuthenticatedSocket) => {
  const userId = socket.userId;
  if (!userId) {
    socket.disconnect();
    return;
  }

  console.log("A user connected:", socket.id);

  try {
    await addSocketUser(userId, socket.id);
    await emitOnlineUsers();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Socket connection setup error:", message);
  }

  // Typing events
  socket.on("typing", async (payload: TypingPayload | undefined) => {
    try {
      const receiverId = payload?.receiverId;
      if (!receiverId || typeof receiverId !== "string") return;

      const receiverSocketIds = await getReceiverSocketIds(receiverId);
      receiverSocketIds.forEach((socketId) => {
        io.to(socketId).emit("userTyping", { userId });
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Socket typing handler error:", message);
    }
  });

  socket.on("stopTyping", async (payload: TypingPayload | undefined) => {
    try {
      const receiverId = payload?.receiverId;
      if (!receiverId || typeof receiverId !== "string") return;

      const receiverSocketIds = await getReceiverSocketIds(receiverId);
      receiverSocketIds.forEach((socketId) => {
        io.to(socketId).emit("userStopTyping", { userId });
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Socket stopTyping handler error:", message);
    }
  });

  socket.on("disconnect", async () => {
    console.log("A user disconnected:", socket.id);
    try {
      await removeSocketUserBySocketId(socket.id);
      await emitOnlineUsers();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Socket disconnect cleanup error:", message);
    }
  });
});

export { io, app, server };
