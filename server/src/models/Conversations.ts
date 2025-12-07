import mongoose, { Schema, Document } from "mongoose";

export interface IConversation extends Document {
  members: string[];
}

const ConversationSchema: Schema = new Schema(
    {
      members: { type: [String], required: true },
    },
    { timestamps: true }
);

export default mongoose.model<IConversation>("Conversations", ConversationSchema);
