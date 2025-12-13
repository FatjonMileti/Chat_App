import { z } from "zod"

export const SignUpSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const LogInSchema = z.object({
  email: z.email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});