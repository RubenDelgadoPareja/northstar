import { InjectionToken } from '@angular/core';

import type { AuthRepository } from '../domain/repositories/auth.repository';
import type { CustomersRepository } from '../domain/repositories/customers.repository';
import type { MetricsRepository } from '../domain/repositories/metrics.repository';

/**
 * Angular DI tokens for the DOMAIN-owned repository contracts. Tokens live in
 * the composition layer — never in the domain — so the domain stays free of
 * Angular imports and remains portable across the three apps.
 */
export const AUTH_REPOSITORY = new InjectionToken<AuthRepository>('AuthRepository');

export const CUSTOMERS_REPOSITORY = new InjectionToken<CustomersRepository>('CustomersRepository');

export const METRICS_REPOSITORY = new InjectionToken<MetricsRepository>('MetricsRepository');
