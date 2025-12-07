import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env";
import {Users} from "../models/Users";

export interface AuthRequest extends Request {
    user?: any;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const token = authHeader.split(" ")[1];
        const decoded: any = jwt.verify(token, config.JWT_SECRET_KEY);
        if (!decoded) return res.status(401).json({ message: "Unauthorized" });

        const user = await Users.findById(decoded.userId).select("-password");
        if (!user) return res.status(401).json({ message: "Unauthorized" });

        req.user = {
            id: user._id.toString(),
            email: user.email,
            fullName: user.fullName,
        };

        next();
    } catch (err) {
        console.error("Auth middleware error", err);
        return res.status(401).json({ message: "Unauthorized" });
    }
};
