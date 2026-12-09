import type { User } from "@northstar/api-client";

export interface DemoUser extends User {
  password: string;
}

/**
 * In-memory users for the simulated auth flow. Plaintext passwords are
 * deliberate: this API is a frontend showcase, not a production backend.
 */
export const DEMO_USERS: DemoUser[] = [
  { email: "demo@northstar.dev", name: "Demo User", password: "northstar-demo" },
];
