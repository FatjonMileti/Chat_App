import jwt from "jsonwebtoken";
import type { CookieOptions, Response } from "express";
import type { Types } from "mongoose";

const getCookieOptions = (): CookieOptions => ({
  httpOnly: true, // prevent XSS attacks
  sameSite: "strict", // prevent CSRF attacks
  secure: process.env.NODE_ENV === "production",
});

export interface JwtPayload {
  userId: string;
}

export const generateToken = (userId: string | Types.ObjectId, res: Response): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not set");
  }

  const token = jwt.sign({ userId: String(userId) }, secret, {
    expiresIn: "7d",
  });

  res.cookie("jwt", token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in MS
  });

  return token;
};

export const clearTokenCookie = (res: Response): void => {
  res.cookie("jwt", "", {
    ...getCookieOptions(),
    maxAge: 0,
  });
};
