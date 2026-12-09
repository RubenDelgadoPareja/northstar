import { createApiClient } from "@northstar/api-client";

import { ApiDataSource } from "../data/datasources/api.datasource";
import { ApiAuthRepository } from "../data/repositories/api-auth.repository";
import { ApiCustomersRepository } from "../data/repositories/api-customers.repository";
import { ApiMetricsRepository } from "../data/repositories/api-metrics.repository";
import { CreateCustomerUseCase } from "../domain/usecases/create-customer.usecase";
import { DeleteCustomerUseCase } from "../domain/usecases/delete-customer.usecase";
import { GetCustomerUseCase } from "../domain/usecases/get-customer.usecase";
import { GetMeUseCase } from "../domain/usecases/get-me.usecase";
import { GetOverviewUseCase } from "../domain/usecases/get-overview.usecase";
import { ListCustomersUseCase } from "../domain/usecases/list-customers.usecase";
import { LoginUseCase } from "../domain/usecases/login.usecase";
import { UpdateCustomerUseCase } from "../domain/usecases/update-customer.usecase";

/**
 * The dependency shape shared by BOTH composition roots. Same layers as the
 * React SPA — the difference is that Next needs one root per runtime.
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

export function createAppDependencies(
  apiUrl: string,
  getToken: () => string | null,
): AppDependencies {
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

export const API_URL = process.env.API_URL ?? "http://localhost:8787";
