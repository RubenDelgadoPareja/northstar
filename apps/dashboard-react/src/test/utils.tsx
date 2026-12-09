import type { ReactElement } from "react";

import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";

/**
 * Renders UI with the providers it needs in tests: a throwaway QueryClient
 * (no retries) and a MemoryRouter with an explicit route table so guards and
 * navigation can be asserted.
 */
export function renderWithProviders(
  ui: ReactElement,
  {
    route = "/",
    routes,
  }: { route?: string; routes?: Array<{ path: string; element: ReactElement }> } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const routeTable = routes ?? [{ path: "*", element: ui }];

  const rendered = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          {routeTable.map((entry) => (
            <Route key={entry.path} path={entry.path} element={entry.element} />
          ))}
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

  return { ...rendered, queryClient };
}
