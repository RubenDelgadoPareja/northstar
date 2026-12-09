import type { CustomersRepository } from '../repositories/customers.repository';
import { assertDeletionAllowed } from '../policies';

/**
 * Deletes a customer. Revenue-bearing active customers require explicit
 * confirmation — the presentation layer catches the domain error and asks.
 */
export class DeleteCustomerUseCase {
  constructor(private readonly customers: CustomersRepository) {}

  async execute(id: string, confirmed = false): Promise<{ ok: boolean }> {
    const customer = await this.customers.get(id);
    assertDeletionAllowed(customer, confirmed);
    return this.customers.delete(id);
  }
}
