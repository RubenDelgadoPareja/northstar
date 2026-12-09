import type {
  Customer,
  CustomerInput,
  CustomerUpdate,
  CustomersQuery,
  Paginated,
} from '../../domain/entities';
import type { CustomersRepository } from '../../domain/repositories/customers.repository';
import type { ApiDataSource } from '../datasources/api.datasource';

export class ApiCustomersRepository implements CustomersRepository {
  constructor(private readonly dataSource: ApiDataSource) {}

  list(query: Partial<CustomersQuery>): Promise<Paginated<Customer>> {
    return this.dataSource.listCustomers(query);
  }

  get(id: string): Promise<Customer> {
    return this.dataSource.getCustomer(id);
  }

  create(input: CustomerInput): Promise<Customer> {
    return this.dataSource.createCustomer(input);
  }

  update(id: string, input: CustomerUpdate): Promise<Customer> {
    return this.dataSource.updateCustomer(id, input);
  }

  delete(id: string): Promise<{ ok: boolean }> {
    return this.dataSource.deleteCustomer(id);
  }
}
