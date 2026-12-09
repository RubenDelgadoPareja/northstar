import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ActiveCustomerDeletionRequiresConfirmationError } from "@/domain/errors";
import { container } from "@/di/container";

export type DeleteRequestResult = "deleted" | "needs-confirmation";

/**
 * Customer detail view model: loads one customer and drives the deletion
 * flow. The business rule (paying active customers need confirmation) lives
 * in the domain — this VM just translates its error into a UI decision.
 */
export function useCustomerDetailViewModel(id: string) {
  const queryClient = useQueryClient();

  const customer = useQuery({
    queryKey: ["customer", id] as const,
    queryFn: () => container.getCustomer.execute(id),
  });

  const remove = useMutation({
    mutationFn: (confirmed: boolean) => container.deleteCustomer.execute(id, confirmed),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["customer", id] as const });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });

  async function requestDelete(): Promise<DeleteRequestResult> {
    try {
      await remove.mutateAsync(false);
      return "deleted";
    } catch (error) {
      if (error instanceof ActiveCustomerDeletionRequiresConfirmationError) {
        return "needs-confirmation";
      }
      throw error;
    }
  }

  async function confirmDelete(): Promise<void> {
    await remove.mutateAsync(true);
  }

  return { customer, requestDelete, confirmDelete, deleting: remove.isPending };
}
