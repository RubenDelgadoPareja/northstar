import type { Customer } from "../entities";
import type { CustomersRepository } from "../repositories/customers.repository";

/** Loads a single customer by id. */
export class GetCustomerUseCase {
  constructor(private readonly customers: CustomersRepository) {}

  execute(id: string): Promise<Customer> {
    return this.customers.get(id);
  }
}
