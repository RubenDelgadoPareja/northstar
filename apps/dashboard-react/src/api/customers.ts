import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  Customer,
  CustomerInput,
  CustomersQuery,
  CustomerUpdate,
} from "@northstar/api-client";

import { apiClient } from "./client";

export function useCustomers(query: Partial<CustomersQuery>) {
  return useQuery({
    queryKey: ["customers", query] as const,
    queryFn: () => apiClient.listCustomers(query),
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ["customer", id] as const,
    queryFn: () => apiClient.getCustomer(id),
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CustomerInput) => apiClient.createCustomer(input),
    onSuccess: (created: Customer) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      queryClient.setQueryData(["customer", created.id] as const, created);
    },
  });
}

export function useUpdateCustomer(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CustomerUpdate) => apiClient.updateCustomer(id, input),
    onSuccess: (updated: Customer) => {
      queryClient.setQueryData(["customer", id] as const, updated);
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.deleteCustomer(id),
    onSuccess: (_result, id: string) => {
      queryClient.removeQueries({ queryKey: ["customer", id] as const });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });
}
