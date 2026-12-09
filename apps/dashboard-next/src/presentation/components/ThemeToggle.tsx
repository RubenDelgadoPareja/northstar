"use client";

import { applyTheme, getStoredTheme } from "@/presentation/theme";

/**
 * Zero-state theme toggle: which icon shows is pure CSS (`.dark`), so there
 * is nothing to hydrate wrong — no signals, no effects, no state.
 */
export function ThemeToggle() {
  function toggleTheme(): void {
    applyTheme(getStoredTheme() === "dark" ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark theme"
      className="rounded-md border border-border p-2 text-text-muted hover:bg-surface-muted"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current dark:hidden">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="hidden h-4 w-4 fill-current dark:block"
      >
        <path d="M12 4V1m0 22v-3M4 12H1m22 0h-3m-4.95-7.05-2.12-2.12M6.34 17.66l-2.12 2.12m12.73 0-2.12-2.12M6.34 6.34 4.22 4.22M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
      </svg>
    </button>
  );
}
