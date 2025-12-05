import { z } from "zod";

export const createMessageSchema = z.object({
  conversationId: z.string().optional(),
  senderId: z.string().min(1, "Sender ID is required"),
  message: z.string().min(1, "Message cannot be empty").max(1000, "Message is too long"),
  receiverId: z.string().optional(),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;

