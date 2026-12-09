import { Navigate, useNavigate } from "react-router";

import { isAuthenticated } from "@/presentation/auth/token-store";
import { useLoginViewModel } from "./useLoginViewModel";

export function LoginPage() {
  const navigate = useNavigate();
  const vm = useLoginViewModel();

  if (isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const result = await vm.submit();
    if (result === "ok") {
      navigate("/", { replace: true });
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
