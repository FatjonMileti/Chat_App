import dotenv from "dotenv";
dotenv.config();

export default {
    PORT: process.env.PORT || "8000",
    SOCKET_PORT: process.env.SOCKET_PORT || "5000",
    CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",
    MONGO_URI: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/chatdb",
    JWT_SECRET_KEY: process.env.JWT_SECRET_KEY || "THIS_IS_A_JWT_SECRET_KEY",
    REDIS_HOST: process.env.REDIS_HOST || "127.0.0.1",
    REDIS_PORT: process.env.REDIS_PORT || "6379",
    REDIS_USERNAME: process.env.REDIS_USERNAME || "",
    REDIS_PASSWORD: process.env.REDIS_PASSWORD || ""
};
