import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import type { JwtPayload } from "../lib/utils.js";

export const protectRoute = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined = req.cookies?.jwt;

    // Also allow Bearer token from Authorization header (for native apps)
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      res.status(401).json({ message: "Unauthorized - No Token Provided" });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({ message: "Server misconfiguration" });
      return;
    }

    const decoded = jwt.verify(token, secret) as JwtPayload;

    if (!decoded?.userId) {
      res.status(401).json({ message: "Unauthorized - Invalid Token" });
      return;
    }

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      res.status(401).json({ message: "Unauthorized - User not found" });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError")
    ) {
      res.status(401).json({ message: "Unauthorized - Invalid or Expired Token" });
      return;
    }
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error in protectRoute middleware:", message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
