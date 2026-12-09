import { describe, expect, it } from 'vitest';

import {
  ActiveCustomerDeletionRequiresConfirmationError,
  TrialCustomerCannotHaveRevenueError,
} from './errors';
import { assertDeletionAllowed, assertTrialHasNoRevenue } from './policies';

describe('assertTrialHasNoRevenue', () => {
  it('rejects revenue on trial customers', () => {
    expect(() => assertTrialHasNoRevenue('trial', 500)).toThrowError(
      TrialCustomerCannotHaveRevenueError,
    );
  });

  it('allows zero revenue on trial customers', () => {
    expect(() => assertTrialHasNoRevenue('trial', 0)).not.toThrow();
  });

  it('allows revenue on active customers', () => {
    expect(() => assertTrialHasNoRevenue('active', 500)).not.toThrow();
  });
});

describe('assertDeletionAllowed', () => {
  it('requires confirmation for active revenue-bearing customers', () => {
    expect(() => assertDeletionAllowed({ status: 'active', mrr: 100 }, false)).toThrowError(
      ActiveCustomerDeletionRequiresConfirmationError,
    );
  });

  it('allows confirmed deletion of active revenue-bearing customers', () => {
    expect(() => assertDeletionAllowed({ status: 'active', mrr: 100 }, true)).not.toThrow();
  });

  it('allows direct deletion of churned customers without confirmation', () => {
    expect(() => assertDeletionAllowed({ status: 'churned', mrr: 0 }, false)).not.toThrow();
  });

  it('allows direct deletion of active customers without revenue', () => {
    expect(() => assertDeletionAllowed({ status: 'active', mrr: 0 }, false)).not.toThrow();
  });
});
