import type { Customer, CustomerUpdate } from '../entities';
import type { CustomersRepository } from '../repositories/customers.repository';
import { assertTrialHasNoRevenue } from '../policies';

/**
 * Partially updates a customer, enforcing the trial/no-revenue rule against
 * the MERGED state (current values + patch), not the patch alone.
 */
export class UpdateCustomerUseCase {
  constructor(private readonly customers: CustomersRepository) {}

  async execute(id: string, input: CustomerUpdate): Promise<Customer> {
    const current = await this.customers.get(id);
    assertTrialHasNoRevenue(input.status ?? current.status, input.mrr ?? current.mrr);
    return this.customers.update(id, input);
  }
}
