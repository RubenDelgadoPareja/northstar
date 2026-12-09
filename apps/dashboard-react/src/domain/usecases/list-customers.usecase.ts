import type { CustomersQuery, Paginated, Customer } from "../entities";
import type { CustomersRepository } from "../repositories/customers.repository";

/** Lists customers with filtering, sorting and pagination. */
export class ListCustomersUseCase {
  constructor(private readonly customers: CustomersRepository) {}

  execute(query: Partial<CustomersQuery>): Promise<Paginated<Customer>> {
    return this.customers.list(query);
  }
}
