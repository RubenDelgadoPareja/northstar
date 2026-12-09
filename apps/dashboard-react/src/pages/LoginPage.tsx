import { useState } from "react";
import { Navigate, useNavigate } from "react-router";

import { ApiClientError, loginRequestSchema } from "@northstar/api-client";

import { useLogin } from "@/api/auth";
import { isAuthenticated } from "@/auth/auth-store";

/** Demo credentials are public by design — this API is a showcase. */
const DEMO = { email: "demo@northstar.dev", password: "northstar-demo" };

export function LoginPage() {
  const navigate = useNavigate();
  const login = useLogin();
  const [email, setEmail] = useState(DEMO.email);
  const [password, setPassword] = useState(DEMO.password);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);

    // Validate against the shared contract before touching the network.
    const parsed = loginRequestSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError("Enter a valid email and a password of at least 8 characters.");
      return;
    }

    try {
      await login.mutateAsync(parsed.data);
      navigate("/", { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setError("Invalid email or password.");
      } else {
        setError("The API is unreachable. Is it running?");
      }
    }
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
                value={email}
                onChange={(event) => setEmail(event.target.value)}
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
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
          </div>

          {error ? (
            <p role="alert" className="mt-4 text-sm text-danger">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={login.isPending}
            className="mt-6 w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {login.isPending ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-text-muted">
          Demo credentials are pre-filled. See the API README.
        </p>
      </div>
    </main>
  );
}
