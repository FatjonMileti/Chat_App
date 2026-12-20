import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import path from "path";

import { connectDB } from "./lib/db.js";
import { initRedis } from "./lib/redis.js";

import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import { app, server } from "./lib/socket.js";
import { removeAllSocketUsers } from "./sevices/socket-user.service.js";

const PORT = process.env.PORT || 3000;
const __dirname = path.resolve();

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((origin) => origin.trim())
  : true;

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

const connectSrc =
  process.env.NODE_ENV === "production"
    ? ["'self'", "https:", "wss:"]
    : ["'self'", "https:", "wss:", "http://localhost:*", "ws://localhost:*"];

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        connectSrc,
        fontSrc: ["'self'", "https:"],
        frameAncestors: ["'none'"],
      },
    },
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

// Return JSON 404 for unknown API routes instead of serving index.html
app.use("/api/*", (req, res) => {
  res.status(404).json({ message: "API route not found" });
});

if (process.env.NODE_ENV !== "test") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

// Global error handler (e.g. malformed JSON or payload too large)
app.use((err, req, res, next) => {
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ message: "Payload too large. Please upload a smaller image." });
  }
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON payload" });
  }
  console.error("Unhandled server error:", err);
  res.status(500).json({ message: "Internal Server Error" });
});

const startServer = async () => {
  await connectDB();
  const redisReady = await initRedis();
  if (redisReady) {
    await removeAllSocketUsers();
  }

  server.listen(PORT, () => {
    console.log(`Server is running on PORT: ${PORT}`);
  });
};

startServer();
