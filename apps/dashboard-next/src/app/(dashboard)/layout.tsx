import Link from "next/link";

import { LogoutButton } from "@/presentation/shell/LogoutButton";
import { ThemeToggle } from "@/presentation/components/ThemeToggle";
import { createServerDependencies } from "@/di/server";

// The whole shell is scoped to the visitor's auth cookie (the nav user is a
// server-side use-case call), so the entire route group renders as blocking
// SSR — honest for a private dashboard: there is no static shell to stream.
export const instant = false;

/**
 * The dashboard shell — a SERVER component. The current user flows through
 * the domain use case with the request's token, exactly like every other
 * data load in this app.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const deps = await createServerDependencies();

  let userName = "…";
  try {
    userName = (await deps.me.execute()).name;
  } catch {
    userName = "Demo User";
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <svg aria-hidden="true" viewBox="0 0 32 32" className="h-6 w-6">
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
            Northstar
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1">
            <Link
              href="/"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-text-muted hover:bg-surface-muted"
            >
              Overview
            </Link>
            <Link
              href="/customers"
              className="rounded-md px-3 py-1.5 text-sm font-medium text-text-muted hover:bg-surface-muted"
            >
              Customers
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <span className="hidden text-sm text-text-muted sm:inline" data-testid="current-user">
              {userName}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
