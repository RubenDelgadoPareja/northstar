/**
 * Domain entities.
 *
 * This layer imports TYPES ONLY from the shared API contract
 * (@northstar/api-client) — a deliberate decision (see docs/adr/0004):
 * one source of truth for data shapes across the three dashboards, with
 * runtime validation enforced at the datasource edge (zod already runs
 * inside the shared client).
 *
 * What the domain OWNS here are the business rules (`policies.ts`),
 * the repository contracts (`repositories/`) and the use cases
 * (`usecases/`) — the parts that differ from app to app by design.
 */
export type {
  Customer,
  CustomerInput,
  CustomerStatus,
  CustomerUpdate,
  CustomersQuery,
  LoginRequest,
  LoginResponse,
  Overview,
  Paginated,
  SeriesPoint,
  User,
} from '@northstar/api-client';
