import { createApiClient } from "@northstar/api-client";

import { ApiAuthRepository } from "../data/repositories/api-auth.repository";
import { ApiCustomersRepository } from "../data/repositories/api-customers.repository";
import { ApiMetricsRepository } from "../data/repositories/api-metrics.repository";
import { ApiDataSource } from "../data/datasources/api.datasource";
import { GetMeUseCase } from "../domain/usecases/get-me.usecase";
import { GetOverviewUseCase } from "../domain/usecases/get-overview.usecase";
import { LoginUseCase } from "../domain/usecases/login.usecase";
import { CreateCustomerUseCase } from "../domain/usecases/create-customer.usecase";
import { DeleteCustomerUseCase } from "../domain/usecases/delete-customer.usecase";
import { GetCustomerUseCase } from "../domain/usecases/get-customer.usecase";
import { ListCustomersUseCase } from "../domain/usecases/list-customers.usecase";
import { UpdateCustomerUseCase } from "../domain/usecases/update-customer.usecase";
import { getToken } from "../presentation/auth/token-store";

/**
 * Composition root — the ONLY place where layers are wired together.
 * Views and view models depend on this shape (and can be handed a fake of
 * it in tests), never on the concrete data layer.
 */
export interface AppDependencies {
  login: LoginUseCase;
  me: GetMeUseCase;
  overview: GetOverviewUseCase;
  listCustomers: ListCustomersUseCase;
  getCustomer: GetCustomerUseCase;
  createCustomer: CreateCustomerUseCase;
  updateCustomer: UpdateCustomerUseCase;
  deleteCustomer: DeleteCustomerUseCase;
}

export function createAppDependencies(apiUrl: string): AppDependencies {
  const client = createApiClient({ baseUrl: apiUrl, getToken });
  const dataSource = new ApiDataSource(client);

  const auth = new ApiAuthRepository(dataSource);
  const customers = new ApiCustomersRepository(dataSource);
  const metrics = new ApiMetricsRepository(dataSource);

  return {
    login: new LoginUseCase(auth),
    me: new GetMeUseCase(auth),
    overview: new GetOverviewUseCase(metrics),
    listCustomers: new ListCustomersUseCase(customers),
    getCustomer: new GetCustomerUseCase(customers),
    createCustomer: new CreateCustomerUseCase(customers),
    updateCustomer: new UpdateCustomerUseCase(customers),
    deleteCustomer: new DeleteCustomerUseCase(customers),
  };
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8787";

export const container: AppDependencies = createAppDependencies(API_URL);
