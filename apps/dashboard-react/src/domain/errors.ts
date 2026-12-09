/**
 * Base class for business-rule violations raised by the domain layer.
 * Presentation catches these to render meaningful UI (never raw strings).
 */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** Business rule: a customer in trial cannot generate revenue yet. */
export class TrialCustomerCannotHaveRevenueError extends DomainError {
  constructor() {
    super("A customer in trial cannot have revenue — set MRR to 0 or change the status.");
  }
}

/** Business rule: deleting a paying active customer needs explicit confirmation. */
export class ActiveCustomerDeletionRequiresConfirmationError extends DomainError {
  constructor() {
    super("This customer is active and generates revenue. Confirm to delete it.");
  }
}
