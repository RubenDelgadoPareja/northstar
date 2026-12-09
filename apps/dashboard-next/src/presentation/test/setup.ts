import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

import { clearTokenCookie } from "@/presentation/auth/token-store";

afterEach(() => {
  cleanup();
  clearTokenCookie();
  localStorage.clear();
  vi.restoreAllMocks();
});
