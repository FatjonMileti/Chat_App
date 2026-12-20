import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  getMessages,
  getUsersForSidebar,
  markMessagesAsRead,
  sendMessage,
} from "../controllers/message.controller.js";

const router = express.Router();

router.get("/users", protectRoute, getUsersForSidebar);
router.get("/:id", protectRoute, getMessages);
router.patch("/read/:id", protectRoute, markMessagesAsRead);
router.post("/send/:id", protectRoute, sendMessage);

export default router;
