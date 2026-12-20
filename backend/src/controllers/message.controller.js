import mongoose from "mongoose";
import User from "../models/user.model.js";
import Message from "../models/message.model.js";

import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketIds, io } from "../lib/socket.js";

const DATA_IMAGE_REGEX = /^data:image\/(png|jpe?g|gif|webp);base64,/i;

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;

    const [filteredUsers, unreadCounts] = await Promise.all([
      User.find({ _id: { $ne: loggedInUserId } }).select("-password").lean(),
      Message.aggregate([
        {
          $match: {
            receiverId: loggedInUserId,
            read: false,
          },
        },
        {
          $group: {
            _id: "$senderId",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const unreadMap = new Map(
      unreadCounts.map((entry) => [String(entry._id), entry.count])
    );

    const usersWithUnread = filteredUsers.map((user) => ({
      ...user,
      unreadCount: unreadMap.get(String(user._id)) || 0,
    }));

    res.status(200).json(usersWithUnread);
  } catch (error) {
    console.error("Error in getUsersForSidebar:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(userToChatId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    }).sort({ createdAt: 1 });

    // Mark messages from userToChatId to myId as read
    const updateResult = await Message.updateMany(
      { senderId: userToChatId, receiverId: myId, read: false },
      { $set: { read: true } }
    );

    if (updateResult.modifiedCount > 0) {
      try {
        const senderSocketIds = await getReceiverSocketIds(userToChatId);
        senderSocketIds.forEach((socketId) => {
          io.to(socketId).emit("messagesRead", { byUserId: String(myId) });
        });
      } catch (socketError) {
        console.error("Failed to emit messagesRead event:", socketError.message);
      }
    }

    res.status(200).json(messages);
  } catch (error) {
    console.error("Error in getMessages controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const markMessagesAsRead = async (req, res) => {
  try {
    const { id: senderId } = req.params;
    const myId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(senderId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const updateResult = await Message.updateMany(
      { senderId, receiverId: myId, read: false },
      { $set: { read: true } }
    );

    if (updateResult.modifiedCount > 0) {
      try {
        const senderSocketIds = await getReceiverSocketIds(senderId);
        senderSocketIds.forEach((socketId) => {
          io.to(socketId).emit("messagesRead", { byUserId: String(myId) });
        });
      } catch (socketError) {
        console.error("Failed to emit messagesRead event:", socketError.message);
      }
    }

    res.status(200).json({ modifiedCount: updateResult.modifiedCount });
  } catch (error) {
    console.error("Error in markMessagesAsRead controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body ?? {};
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({ message: "Invalid recipient ID" });
    }

    const trimmedText = typeof text === "string" ? text.trim() : "";

    if (!trimmedText && !image) {
      return res.status(400).json({ message: "Message text or image is required" });
    }

    if (image && (typeof image !== "string" || !DATA_IMAGE_REGEX.test(image))) {
      return res.status(400).json({ message: "Image must be a valid PNG, JPG, GIF, or WebP file" });
    }

    const recipientExists = await User.exists({ _id: receiverId });
    if (!recipientExists) {
      return res.status(404).json({ message: "Recipient not found" });
    }

    let imageUrl;
    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image, {
        folder: "chat_app/messages",
        resource_type: "image",
      });
      imageUrl = uploadResponse.secure_url;
    }

    const newMessage = new Message({
      senderId,
      receiverId,
      text: trimmedText || undefined,
      image: imageUrl,
    });

    await newMessage.save();

    try {
      const receiverSocketIds = await getReceiverSocketIds(receiverId);
      receiverSocketIds.forEach((socketId) => {
        io.to(socketId).emit("newMessage", newMessage);
      });
    } catch (socketError) {
      console.error("Failed to emit newMessage event:", socketError.message);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error in sendMessage controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
