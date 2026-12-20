import jwt from "jsonwebtoken";

const getCookieOptions = () => ({
  httpOnly: true, // prevent XSS attacks
  sameSite: "strict", // prevent CSRF attacks
  secure: process.env.NODE_ENV === "production",
});

export const generateToken = (userId, res) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is not set");
  }

  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("jwt", token, {
    ...getCookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in MS
  });

  return token;
};

export const clearTokenCookie = (res) => {
  res.cookie("jwt", "", {
    ...getCookieOptions(),
    maxAge: 0,
  });
};
