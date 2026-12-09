const secret = process.env.JWT_SECRET;

if (!secret && process.env.NODE_ENV === "production") {
  throw new Error("JWT_SECRET must be set in production (see apps/api/README.md)");
}

/** HS256 secret for the simulated auth flow. Override via JWT_SECRET. */
export const JWT_SECRET: string = secret ?? "dev-secret-change-me";
