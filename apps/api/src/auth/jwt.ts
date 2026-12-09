import { SignJWT, jwtVerify } from "jose";

import type { User } from "@northstar/api-client";
import { userSchema } from "@northstar/api-client";

import { JWT_SECRET } from "../env.js";

const encodedSecret = new TextEncoder().encode(JWT_SECRET);

/** Signs a 24h HS256 token carrying the user's email and name. */
export async function signToken(user: User): Promise<string> {
  return new SignJWT({ name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.email)
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(encodedSecret);
}

/** Returns the user for a valid token, or null for anything else. */
export async function verifyToken(token: string): Promise<User | null> {
  try {
    const { payload } = await jwtVerify(token, encodedSecret);
    return userSchema.parse({ email: payload.sub, name: payload.name });
  } catch {
    return null;
  }
}
