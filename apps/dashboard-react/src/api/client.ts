import { createApiClient } from "@northstar/api-client";

import { getToken } from "@/auth/auth-store";

/**
 * The one API client instance for the whole app. TanStack Query owns the
 * server-state layer on top of it; this stays transport-only by design.
 */
export const apiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL ?? "http://localhost:8787",
  getToken,
});
