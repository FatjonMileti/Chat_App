import mongoose, { Schema, Document } from "mongoose";

export interface IMessage extends Document {
  conversationId: string;
  senderId: string;
  message: string;
}

const MessageSchema: Schema = new Schema(
    {
      conversationId: { type: String, required: true },
      senderId: { type: String, required: true },
      message: { type: String, required: true },
    },
    { timestamps: true }
);

export default mongoose.model<IMessage>("Messages", MessageSchema);
