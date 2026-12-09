import { Navigate, NavLink, Outlet, useNavigate } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { container } from "@/di/container";
import { ThemeToggle } from "@/presentation/components/ThemeToggle";
import { clearToken, isAuthenticated } from "@/presentation/auth/token-store";
import { meQueryKey } from "@/presentation/login/useLoginViewModel";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? "bg-accent-100 text-accent-700" : "text-text-muted hover:bg-surface-muted"
  }`;

export function RootLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const me = useQuery({
    queryKey: meQueryKey,
    queryFn: () => container.me.execute(),
  });

  // Route guard: the shell itself is the protected boundary for all children.
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  function handleLogout(): void {
    clearToken();
    queryClient.clear();
    navigate("/login");
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
          <a href="/" className="flex items-center gap-2 font-semibold">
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
          </a>

          <nav aria-label="Main" className="flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              Overview
            </NavLink>
            <NavLink to="/customers" className={navLinkClass}>
              Customers
            </NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <span className="hidden text-sm text-text-muted sm:inline" data-testid="current-user">
              {me.data?.name ?? "…"}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-text-muted hover:bg-surface-muted"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
