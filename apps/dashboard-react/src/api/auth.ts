import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { LoginResponse } from "@northstar/api-client";

import { apiClient } from "./client";
import { setToken } from "@/auth/auth-store";

export const meQueryKey = ["me"] as const;

export function useMe() {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: () => apiClient.me(),
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { email: string; password: string }) => apiClient.login(input),
    onSuccess: (data: LoginResponse) => {
      setToken(data.token);
      queryClient.setQueryData(meQueryKey, data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // Client-side only: the API is stateless (JWTs expire on their own).
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}
