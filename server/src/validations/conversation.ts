import { z } from "zod";

export const createConversationSchema = z.object({
  senderId: z.string().min(1, "Sender ID is required"),
  receiverId: z.string().min(1, "Receiver ID is required"),
});

export type CreateConversationInput = z.infer<typeof createConversationSchema>;

