import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {IUser, Users} from "../models/Users";
import config from "../config/env";

export const registerUser = async ({ fullName, email, password }: IUser) => {
    const exist = await Users.exists({ email });
    if (exist)
        return { status: 400, message: "User already exists" };

    const hashed = await bcrypt.hash(password, 10);
    await Users.create({ fullName, email, password: hashed });

    return { status: 200, message: "User registered successfully" };
};

export const loginUser = async ({ email, password }: Pick<IUser, "email" | "password">) => {
    const user = await Users.findOne({ email });
    if (!user)
        return { status: 400, message: "Invalid credentials" };

    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
        return { status: 400, message: "Invalid credentials" };

    const token = jwt.sign(
        { userId: user._id, email: user.email, fullName: user.fullName },
        config.JWT_SECRET_KEY,
        { expiresIn: "1d" }
    );

    return {status: 200, token};
};
