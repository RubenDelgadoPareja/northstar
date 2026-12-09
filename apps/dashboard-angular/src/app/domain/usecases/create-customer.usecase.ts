import type { Customer, CustomerInput } from '../entities';
import type { CustomersRepository } from '../repositories/customers.repository';
import { assertTrialHasNoRevenue } from '../policies';

/**
 * Creates a customer, enforcing the domain rule that trial customers
 * cannot carry revenue. Format validation already happened at the view
 * (shared contract schema); business rules live here.
 */
export class CreateCustomerUseCase {
  constructor(private readonly customers: CustomersRepository) {}

  async execute(input: CustomerInput): Promise<Customer> {
    assertTrialHasNoRevenue(input.status, input.mrr);
    return this.customers.create(input);
  }
}
