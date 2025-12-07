import { Router } from "express";
import { sendMessage, getMessages } from "../controllers/message.controller";
import { validate } from "../middleware/validate";
import { createMessageSchema } from "../validations/message";

const router = Router();

router.post("/", validate(createMessageSchema), sendMessage);
router.get("/:conversationId", getMessages);

export default router;
