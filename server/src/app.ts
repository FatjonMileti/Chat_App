import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import { Server } from "socket.io";
import { createServer } from "http";
import "./db/connection";
import Users from "./models/Users";
import Conversations from "./models/Conversations";
import Messages from "./models/Messages";
import { connectRedis } from "redis-orm-lite";
import { RedisUser } from "./models/RedisUser";
import type { IRedisUser } from "./models/RedisUser";
import { validate } from "./middleware/validate";
import { registerSchema, loginSchema } from "./validations/auth";
import { createConversationSchema } from "./validations/conversation";
import { createMessageSchema } from "./validations/message";

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  },
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cors());

const port = process.env.PORT || 8000;
const socketPort = process.env.SOCKET_PORT || 5000;

// Initialize Redis ORM
(async () => {
  try {
    const redisHost = process.env.REDIS_HOST || "127.0.0.1";
    const redisPort = process.env.REDIS_PORT || "6379";
    const redisUsername = process.env.REDIS_USERNAME;
    const redisPassword = process.env.REDIS_PASSWORD;

    // Build Redis URL
    let redisUrl = "redis://";
    if (redisUsername && redisPassword) {
      redisUrl += `${redisUsername}:${redisPassword}@`;
    } else if (redisPassword) {
      redisUrl += `:${redisPassword}@`;
    }
    redisUrl += `${redisHost}:${redisPort}`;

    await connectRedis(redisUrl);
    console.log("Redis>> Connected to Redis!");
  } catch (error) {
    console.log("Redis>> Error in the Connection", error);
  }
})();

// Socket.io
interface SocketUser {
  userId: string;
  socketId: string;
}

let users: SocketUser[] = [];

io.on("connection", (socket) => {
  console.log("User connected", socket.id);

  socket.on("addUser", async (userId: string) => {
    try {
      // Get all users from Redis
      const allUsers = await RedisUser.find();
      users = allUsers.map((u) => ({
        userId: u.userId,
        socketId: u.socketId,
      })) as SocketUser[];

      const isUserExist = users.find((user) => user.userId === userId);
      if (!isUserExist) {
        const user: SocketUser = { userId, socketId: socket.id };
        users.push(user);
        await RedisUser.create({
          userId,
          socketId: socket.id,
        });
        io.emit("getUsers", users);
      } else {
        // Update socket ID if user exists
        const existingUser = allUsers.find((u) => u.userId === userId);
        if (existingUser && existingUser.id) {
          await RedisUser.updateOne(
            { userId },
            { socketId: socket.id }
          );
          const userIndex = users.findIndex((u) => u.userId === userId);
          if (userIndex !== -1) {
            users[userIndex].socketId = socket.id;
          }
          io.emit("getUsers", users);
        }
      }
    } catch (error) {
      console.error("Redis error:", error);
    }
  });

  socket.on(
    "sendMessage",
    async ({
      senderId,
      receiverId,
      message,
      conversationId,
    }: {
      senderId: string;
      receiverId: string;
      message: string;
      conversationId: string;
    }) => {
      try {
        const receiver = users.find((user) => user.userId === receiverId);
        const sender = users.find((user) => user.userId === senderId);
        const user = await Users.findById(senderId);

        if (!user) {
          return;
        }

        const userData = {
          id: user._id.toString(),
          fullName: user.fullName,
          email: user.email,
        };

        if (receiver) {
          io.to(receiver.socketId).to(sender?.socketId || "").emit("getMessage", {
            senderId,
            message,
            conversationId,
            receiverId,
            user: userData,
          });
        } else {
          io.to(sender?.socketId || "").emit("getMessage", {
            senderId,
            message,
            conversationId,
            receiverId,
            user: userData,
          });
        }
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
  );

  socket.on(
    "sendNotification",
    ({ senderName, receiverId }: { senderName: string; receiverId: string }) => {
      const receiver = users.find((user) => user.userId === receiverId);
      if (receiver) {
        io.to(receiver.socketId).emit("getNotification", {
          senderName,
        });
      }
    }
  );

  socket.on("disconnect", async () => {
    try {
      const disconnectedUser = users.find((user) => user.socketId === socket.id);
      if (disconnectedUser) {
        users = users.filter((user) => user.socketId !== socket.id);
        await RedisUser.deleteOne({ userId: disconnectedUser.userId });
        io.emit("getUsers", users);
      }
    } catch (error) {
      console.error("Error on disconnect:", error);
    }
  });
});

// Routes
app.get("/", (req: Request, res: Response) => {
  res.send("Welcome");
});

app.post("/api/register", validate(registerSchema), async (req: Request, res: Response) => {
  try {
    const { fullName, email, password } = req.body;

    const isAlreadyExist = await Users.findOne({ email });
    if (isAlreadyExist) {
      return res.status(400).send("User already exists");
    }

    const newUser = new Users({ fullName, email });
    bcryptjs.hash(password, 10, async (err, hashedPassword) => {
      if (err) {
        return res.status(500).send("Error hashing password");
      }
      newUser.set("password", hashedPassword);
      await newUser.save();
      return res.status(200).send("User registered successfully");
    });
  } catch (error) {
    console.log(error, "Error");
    return res.status(500).send("Internal server error");
  }
});

app.post("/api/login", validate(loginSchema), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(400).send("User email or password is incorrect");
    }

    const validateUser = await bcryptjs.compare(password, user.password);
    if (!validateUser) {
      return res.status(400).send("User email or password is incorrect");
    }

    const payload = {
      userId: user._id.toString(),
      email: user.email,
    };

    const JWT_SECRET_KEY = process.env.JWT_SECRET_KEY || "THIS_IS_A_JWT_SECRET_KEY";

    jwt.sign(
      payload,
      JWT_SECRET_KEY,
      { expiresIn: 84600 },
      async (err, token) => {
        if (err) {
          return res.status(500).send("Error generating token");
        }
        await Users.updateOne(
          { _id: user._id },
          {
            $set: { token },
          }
        );
        return res.status(200).json({
          user: {
            id: user._id.toString(),
            email: user.email,
            fullName: user.fullName,
          },
          token: token,
        });
      }
    );
  } catch (error) {
    console.log(error, "Error");
    return res.status(500).send("Internal server error");
  }
});

app.post("/api/conversation", validate(createConversationSchema), async (req: Request, res: Response) => {
  try {
    const { senderId, receiverId } = req.body;

    const newConversation = new Conversations({
      members: [senderId, receiverId],
    });
    await newConversation.save();
    res.status(200).send("Conversation created successfully");
  } catch (error) {
    console.log(error, "Error");
    return res.status(500).send("Internal server error");
  }
});

app.get("/api/conversations/:userId", async (req: Request, res: Response) => {
  try {
    const userId = req.params.userId;
    const conversations = await Conversations.find({
      members: { $in: [userId] },
    });

    const conversationUserData = await Promise.all(
      conversations.map(async (conversation) => {
        const receiverId = conversation.members.find((member) => member !== userId);
        if (!receiverId) {
          return null;
        }
        const user = await Users.findById(receiverId);
        if (!user) {
          return null;
        }
        return {
          user: {
            receiverId: user._id.toString(),
            email: user.email,
            fullName: user.fullName,
          },
          conversationId: conversation._id.toString(),
        };
      })
    );

    const filteredData = conversationUserData.filter((item) => item !== null);
    res.status(200).json(filteredData);
  } catch (error) {
    console.log(error, "Error");
    return res.status(500).send("Internal server error");
  }
});

app.post("/api/message", validate(createMessageSchema), async (req: Request, res: Response) => {
  try {
    const { conversationId, senderId, message, receiverId = "" } = req.body;

    if (conversationId === "new" && receiverId) {
      const newConversation = new Conversations({
        members: [senderId, receiverId],
      });
      await newConversation.save();
      const newMessage = new Messages({
        conversationId: newConversation._id.toString(),
        senderId,
        message,
      });
      await newMessage.save();
      return res.status(200).send("Message sent successfully");
    } else if (!conversationId && !receiverId) {
      return res.status(400).send("Please fill all required fields");
    }

    if (!conversationId) {
      return res.status(400).send("Please provide conversationId");
    }

    const newMessage = new Messages({ conversationId, senderId, message });
    await newMessage.save();
    res.status(200).send("Message sent successfully");
  } catch (error) {
    console.log(error, "Error");
    return res.status(500).send("Internal server error");
  }
});

app.get("/api/message/:conversationId", async (req: Request, res: Response) => {
  try {
    const checkMessages = async (conversationId: string) => {
      const messages = await Messages.find({ conversationId });
      const messageUserData = await Promise.all(
        messages.map(async (message) => {
          const user = await Users.findById(message.senderId);
          if (!user) {
            return null;
          }
          return {
            user: {
              id: user._id.toString(),
              email: user.email,
              fullName: user.fullName,
            },
            message: message.message,
          };
        })
      );

      const filteredData = messageUserData.filter((item) => item !== null);
      res.status(200).json(filteredData);
    };

    const conversationId = req.params.conversationId;
    if (conversationId === "new") {
      const senderId = req.query.senderId as string;
      const receiverId = req.query.receiverId as string;

      if (!senderId || !receiverId) {
        return res.status(400).send("Please provide senderId and receiverId");
      }

      const checkConversation = await Conversations.find({
        members: { $all: [senderId, receiverId] },
      });

      if (checkConversation.length > 0) {
        await checkMessages(checkConversation[0]._id.toString());
      } else {
        return res.status(200).json([]);
      }
    } else {
      await checkMessages(conversationId);
    }
  } catch (error) {
    console.log("Error", error);
    return res.status(500).send("Internal server error");
  }
});

app.get("/api/users/:userId", async (req: Request, res: Response) => {
  try {
    const userId = req.params.userId;
    const users = await Users.find({ _id: { $ne: userId } });
    const usersData = await Promise.all(
      users.map(async (user) => {
        return {
          user: {
            email: user.email,
            fullName: user.fullName,
            receiverId: user._id.toString(),
          },
        };
      })
    );
    res.status(200).json(usersData);
  } catch (error) {
    console.log("Error", error);
    return res.status(500).send("Internal server error");
  }
});

app.listen(port, () => {
  console.log("listening on port " + port);
});

httpServer.listen(socketPort, () => {
  console.log("Socket.io listening on port " + socketPort);
});

