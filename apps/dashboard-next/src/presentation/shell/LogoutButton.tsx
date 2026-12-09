"use client";

import { useRouter } from "next/navigation";

import { clearTokenCookie } from "@/presentation/auth/token-store";

export function LogoutButton() {
  const router = useRouter();

  function handleLogout(): void {
    clearTokenCookie();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-text-muted hover:bg-surface-muted"
    >
      Log out
    </button>
  );
}
