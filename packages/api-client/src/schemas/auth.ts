import { z } from "zod";

export const userSchema = z.object({
  email: z.email(),
  name: z.string().min(1),
});
export type User = z.infer<typeof userSchema>;

export const loginRequestSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const loginResponseSchema = z.object({
  token: z.string().min(1),
  user: userSchema,
});
export type LoginResponse = z.infer<typeof loginResponseSchema>;
