"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ApiClientError, loginRequestSchema } from "@northstar/api-client";

import { clientContainer } from "@/di/client";
import { setTokenCookie } from "@/presentation/auth/token-store";

/** Demo credentials are public by design — this API is a showcase. */
const DEMO = { email: "demo@northstar.dev", password: "northstar-demo" };

export type LoginResult = "ok" | "invalid-form" | "invalid-credentials" | "unreachable";

/**
 * Login view model (client island): format validation against the shared
 * contract, then the domain use case; success lands a cookie the proxy
 * guard and the server composition root both understand.
 */
export function useLoginViewModel() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO.email);
  const [password, setPassword] = useState(DEMO.password);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(): Promise<LoginResult> {
    setError(null);

    const parsed = loginRequestSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError("Enter a valid email and a password of at least 8 characters.");
      return "invalid-form";
    }

    setPending(true);
    try {
      const session = await clientContainer.login.execute(parsed.data);
      setTokenCookie(session.token);
      router.replace("/");
      router.refresh();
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

export function LoginForm() {
  const vm = useLoginViewModel();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    await vm.submit();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6">
      <div className="w-full max-w-sm rounded-lg border border-border bg-surface p-8 shadow-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <svg aria-hidden="true" viewBox="0 0 32 32" className="h-7 w-7">
            <rect width="32" height="32" rx="8" className="fill-primary" />
            <path
              d="M10 23V9l12 14V9"
              stroke="var(--ns-on-primary)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <h1 className="text-xl font-semibold">Northstar</h1>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={vm.email}
                onChange={(event) => vm.setEmail(event.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={vm.password}
                onChange={(event) => vm.setPassword(event.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
          </div>

          {vm.error ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              {vm.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={vm.pending}
            className="mt-6 w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {vm.pending ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-text-muted">
          Demo credentials are pre-filled. See the API README.
        </p>
      </div>
    </main>
  );
}
