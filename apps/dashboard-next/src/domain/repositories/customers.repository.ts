import type {
  Customer,
  CustomerInput,
  CustomerUpdate,
  CustomersQuery,
  Paginated,
} from "../entities";

/** Contract the data layer must satisfy for customers. */
export interface CustomersRepository {
  list(query: Partial<CustomersQuery>): Promise<Paginated<Customer>>;
  get(id: string): Promise<Customer>;
  create(input: CustomerInput): Promise<Customer>;
  update(id: string, input: CustomerUpdate): Promise<Customer>;
  delete(id: string): Promise<{ ok: boolean }>;
}
