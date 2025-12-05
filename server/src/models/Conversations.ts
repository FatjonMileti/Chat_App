import mongoose from "mongoose";

interface IConversation extends mongoose.Document {
  members: string[];
}

const conversationSchema = new mongoose.Schema<IConversation>({
  members: {
    type: [String],
    required: true,
  },
});

const Conversations = mongoose.model<IConversation>(
  "Conversation",
  conversationSchema
);

export default Conversations;
export type { IConversation };

