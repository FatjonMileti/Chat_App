import express from "express";
import cors from "cors";
import { connectDB } from "./config/db";
import { initRedis } from "./config/redis";
import conversationRoutes from "./routes/conversation.routes";
import messageRoutes from "./routes/message.routes";
import userRoutes from "./routes/user.routes";
import {authRoutes} from "./routes/auth.routes";

connectDB();
initRedis();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => res.send("Welcome"));

export default app;
