import { Router } from "express";
import { createConversation, getConversations } from "../controllers/conversation.controller";
import { validate } from "../middleware/validate";
import { createConversationSchema } from "../validations/conversation";

const router = Router();

router.post("/", validate(createConversationSchema), createConversation);
router.get("/:userId", getConversations);

export default router;
