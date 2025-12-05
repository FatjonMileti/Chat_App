import mongoose from "mongoose";

interface IMessage extends mongoose.Document {
  conversationId: string;
  senderId: string;
  message: string;
}

const messageSchema = new mongoose.Schema<IMessage>({
  conversationId: {
    type: String,
  },
  senderId: {
    type: String,
  },
  message: {
    type: String,
  },
});

const Messages = mongoose.model<IMessage>("Message", messageSchema);

export default Messages;
export type { IMessage };

