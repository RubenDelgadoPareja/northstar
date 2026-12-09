import type { EnvironmentProviders, Provider } from '@angular/core';
import { makeEnvironmentProviders } from '@angular/core';

import { createApiClient } from '@northstar/api-client';

import { ApiDataSource } from '../data/datasources/api.datasource';
import { ApiAuthRepository } from '../data/repositories/api-auth.repository';
import { ApiCustomersRepository } from '../data/repositories/api-customers.repository';
import { ApiMetricsRepository } from '../data/repositories/api-metrics.repository';
import type { AuthRepository } from '../domain/repositories/auth.repository';
import type { CustomersRepository } from '../domain/repositories/customers.repository';
import type { MetricsRepository } from '../domain/repositories/metrics.repository';
import { CreateCustomerUseCase } from '../domain/usecases/create-customer.usecase';
import { DeleteCustomerUseCase } from '../domain/usecases/delete-customer.usecase';
import { GetCustomerUseCase } from '../domain/usecases/get-customer.usecase';
import { GetMeUseCase } from '../domain/usecases/get-me.usecase';
import { GetOverviewUseCase } from '../domain/usecases/get-overview.usecase';
import { ListCustomersUseCase } from '../domain/usecases/list-customers.usecase';
import { LoginUseCase } from '../domain/usecases/login.usecase';
import { UpdateCustomerUseCase } from '../domain/usecases/update-customer.usecase';
import { getToken } from '../presentation/auth/token-store';
import { AUTH_REPOSITORY, CUSTOMERS_REPOSITORY, METRICS_REPOSITORY } from './tokens';

/** Resolved at deploy time (phase 6): the production API origin on Vercel. */
function resolveApiUrl(): string {
  if (typeof location !== 'undefined' && location.hostname === 'localhost') {
    return 'http://localhost:8787';
  }
  return 'https://northstar-api-ruben051199-8386s-projects.vercel.app';
}

/**
 * Angular's composition root: the DI container replaces the manual
 * `container.ts` of the React app — same layers, idiomatic wiring. Domain
 * contracts become InjectionTokens here; use cases are constructed by
 * factories so the domain itself never imports Angular.
 */
export function provideNorthstar(): EnvironmentProviders {
  const providers: Array<Provider> = [
    {
      provide: AUTH_REPOSITORY,
      useFactory: (): AuthRepository =>
        new ApiAuthRepository(
          new ApiDataSource(createApiClient({ baseUrl: resolveApiUrl(), getToken })),
        ),
    },
    {
      provide: CUSTOMERS_REPOSITORY,
      useFactory: (): CustomersRepository =>
        new ApiCustomersRepository(
          new ApiDataSource(createApiClient({ baseUrl: resolveApiUrl(), getToken })),
        ),
    },
    {
      provide: METRICS_REPOSITORY,
      useFactory: (): MetricsRepository =>
        new ApiMetricsRepository(
          new ApiDataSource(createApiClient({ baseUrl: resolveApiUrl(), getToken })),
        ),
    },
    {
      provide: LoginUseCase,
      useFactory: (auth: AuthRepository) => new LoginUseCase(auth),
      deps: [AUTH_REPOSITORY],
    },
    {
      provide: GetMeUseCase,
      useFactory: (auth: AuthRepository) => new GetMeUseCase(auth),
      deps: [AUTH_REPOSITORY],
    },
    {
      provide: GetOverviewUseCase,
      useFactory: (metrics: MetricsRepository) => new GetOverviewUseCase(metrics),
      deps: [METRICS_REPOSITORY],
    },
    {
      provide: ListCustomersUseCase,
      useFactory: (customers: CustomersRepository) => new ListCustomersUseCase(customers),
      deps: [CUSTOMERS_REPOSITORY],
    },
    {
      provide: GetCustomerUseCase,
      useFactory: (customers: CustomersRepository) => new GetCustomerUseCase(customers),
      deps: [CUSTOMERS_REPOSITORY],
    },
    {
      provide: CreateCustomerUseCase,
      useFactory: (customers: CustomersRepository) => new CreateCustomerUseCase(customers),
      deps: [CUSTOMERS_REPOSITORY],
    },
    {
      provide: UpdateCustomerUseCase,
      useFactory: (customers: CustomersRepository) => new UpdateCustomerUseCase(customers),
      deps: [CUSTOMERS_REPOSITORY],
    },
    {
      provide: DeleteCustomerUseCase,
      useFactory: (customers: CustomersRepository) => new DeleteCustomerUseCase(customers),
      deps: [CUSTOMERS_REPOSITORY],
    },
  ];

  return makeEnvironmentProviders(providers);
}
