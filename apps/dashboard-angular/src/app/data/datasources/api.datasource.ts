import type {
  ApiClient,
  Customer,
  CustomerInput,
  CustomerUpdate,
  CustomersQuery,
  LoginRequest,
  LoginResponse,
  Overview,
  Paginated,
  User,
} from '@northstar/api-client';

/**
 * The ONLY module in this app that talks HTTP. It delegates to the shared
 * API client, which already validates every response against the zod
 * contract — so everything leaving this layer is a trusted, typed shape.
 *
 * The client instance (base URL + token provider) is injected by the
 * composition root (`src/di/container.ts`), keeping this layer free of
 * presentation concerns.
 */
export class ApiDataSource {
  constructor(private readonly client: ApiClient) {}

  login(input: LoginRequest): Promise<LoginResponse> {
    return this.client.login(input);
  }

  me(): Promise<User> {
    return this.client.me();
  }

  overview(): Promise<Overview> {
    return this.client.overview();
  }

  listCustomers(query: Partial<CustomersQuery>): Promise<Paginated<Customer>> {
    return this.client.listCustomers(query);
  }

  getCustomer(id: string): Promise<Customer> {
    return this.client.getCustomer(id);
  }

  createCustomer(input: CustomerInput): Promise<Customer> {
    return this.client.createCustomer(input);
  }

  updateCustomer(id: string, input: CustomerUpdate): Promise<Customer> {
    return this.client.updateCustomer(id, input);
  }

  deleteCustomer(id: string): Promise<{ ok: boolean }> {
    return this.client.deleteCustomer(id);
  }
}
