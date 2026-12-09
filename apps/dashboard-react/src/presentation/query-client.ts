import { QueryCache, QueryClient } from "@tanstack/react-query";

import { ApiClientError } from "@northstar/api-client";

let onUnauthorized: () => void = () => {};

/** main.tsx wires this to the router so a 401 logs the user out. */
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof ApiClientError && error.status === 401) {
        onUnauthorized();
      }
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
