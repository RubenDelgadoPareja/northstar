import type { Customer, CustomerStatus } from './entities';
import {
  ActiveCustomerDeletionRequiresConfirmationError,
  TrialCustomerCannotHaveRevenueError,
} from './errors';

/**
 * Rule 1 — revenue in trial is not allowed.
 * Applied on create and update by the corresponding use cases.
 */
export function assertTrialHasNoRevenue(status: CustomerStatus, mrr: number): void {
  if (status === 'trial' && mrr > 0) {
    throw new TrialCustomerCannotHaveRevenueError();
  }
}

/**
 * Rule 2 — deleting an active, revenue-bearing customer requires explicit
 * confirmation. Cheap deletions (trial/churned/no revenue) go straight
 * through, so the confirmation dialog only appears when it matters.
 */
export function assertDeletionAllowed(
  customer: Pick<Customer, 'status' | 'mrr'>,
  confirmed: boolean,
): void {
  if (customer.status === 'active' && customer.mrr > 0 && !confirmed) {
    throw new ActiveCustomerDeletionRequiresConfirmationError();
  }
}
