import { useQuery } from "@tanstack/react-query";

import { apiClient } from "./client";

export function useOverview() {
  return useQuery({
    queryKey: ["overview"] as const,
    queryFn: () => apiClient.overview(),
  });
}
