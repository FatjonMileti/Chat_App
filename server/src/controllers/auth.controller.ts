import {loginUser, registerUser} from "../services/auth.service";
import {Request, Response} from "express";

export const register = async (req: Request, res: Response) => {
    try {
        const result = await registerUser(req.body);
        return res.status(result.status).send(result.message);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const result = await loginUser(req.body);
        if (result.status !== 200) return res.status(result.status).json({ message: result.message });
        return res.status(result.status).json(result.token);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Internal server error" });
    }
};
