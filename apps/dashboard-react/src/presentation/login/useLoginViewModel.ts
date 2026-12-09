import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { ApiClientError, loginRequestSchema } from "@northstar/api-client";

import { container } from "@/di/container";
import { setToken } from "@/presentation/auth/token-store";

/** Demo credentials are public by design — this API is a showcase. */
export const DEMO = { email: "demo@northstar.dev", password: "northstar-demo" };

export const meQueryKey = ["me"] as const;

export type LoginResult = "ok" | "invalid-form" | "invalid-credentials" | "unreachable";

/**
 * Login view model: owns the form state and the auth flow. The view only
 * renders what this exposes and navigates on "ok".
 */
export function useLoginViewModel() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState(DEMO.email);
  const [password, setPassword] = useState(DEMO.password);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(): Promise<LoginResult> {
    setError(null);

    // Format validation against the shared contract, before any I/O.
    const parsed = loginRequestSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError("Enter a valid email and a password of at least 8 characters.");
      return "invalid-form";
    }

    setPending(true);
    try {
      const session = await container.login.execute(parsed.data);
      setToken(session.token);
      queryClient.setQueryData(meQueryKey, session.user);
      return "ok";
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setError("Invalid email or password.");
        return "invalid-credentials";
      }
      setError("The API is unreachable. Is it running?");
      return "unreachable";
    } finally {
      setPending(false);
    }
  }

  return { email, setEmail, password, setPassword, error, pending, submit };
}
