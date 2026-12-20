import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { clearTokenCookie, generateToken } from "../lib/utils.js";
import User from "../models/user.model.js";
import cloudinary from "../lib/cloudinary.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATA_IMAGE_REGEX = /^data:image\/(png|jpe?g|gif|webp);base64,/i;

interface MongoDuplicateKeyError {
  code?: number;
}

export const signup = async (req: Request, res: Response): Promise<void> => {
  const { fullName, email, password } = (req.body ?? {}) as {
    fullName?: unknown;
    email?: unknown;
    password?: unknown;
  };

  try {
    const trimmedName = typeof fullName === "string" ? fullName.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!trimmedName || !normalizedEmail || typeof password !== "string" || !password) {
      res.status(400).json({ message: "All fields are required" });
      return;
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      res.status(400).json({ message: "Invalid email format" });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ message: "Password must be at least 6 characters" });
      return;
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      res.status(400).json({ message: "Email already exists" });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      fullName: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
    });

    await newUser.save();

    // Generate JWT only after the user is successfully persisted
    const token = generateToken(newUser._id, res);

    res.status(201).json({
      _id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      profilePic: newUser.profilePic,
      createdAt: newUser.createdAt,
      token,
    });
  } catch (error) {
    if ((error as MongoDuplicateKeyError)?.code === 11000) {
      res.status(400).json({ message: "Email already exists" });
      return;
    }
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error in signup controller:", message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = (req.body ?? {}) as {
    email?: unknown;
    password?: unknown;
  };

  try {
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || typeof password !== "string" || !password) {
      res.status(400).json({ message: "Email and password are required" });
      return;
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      res.status(400).json({ message: "Invalid credentials" });
      return;
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      res.status(400).json({ message: "Invalid credentials" });
      return;
    }

    const token = generateToken(user._id, res);

    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      profilePic: user.profilePic,
      createdAt: user.createdAt,
      token,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error in login controller:", message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const logout = (_req: Request, res: Response): void => {
  try {
    clearTokenCookie(res);
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error in logout controller:", message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const { profilePic } = (req.body ?? {}) as { profilePic?: unknown };
    const userId = req.user?._id;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    if (!profilePic || typeof profilePic !== "string") {
      res.status(400).json({ message: "Profile pic is required" });
      return;
    }

    if (!DATA_IMAGE_REGEX.test(profilePic)) {
      res
        .status(400)
        .json({ message: "Profile pic must be a valid image (PNG, JPG, GIF, or WebP)" });
      return;
    }

    const uploadResponse = await cloudinary.uploader.upload(profilePic, {
      folder: "chat_app/profiles",
      resource_type: "image",
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profilePic: uploadResponse.secure_url },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error in updateProfile controller:", message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const checkAuth = (req: Request, res: Response): void => {
  try {
    res.status(200).json(req.user);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error in checkAuth controller:", message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
