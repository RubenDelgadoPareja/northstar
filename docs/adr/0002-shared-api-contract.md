# 2. One shared API with a zod contract package

Date: 2026-12-09

## Status

Accepted

## Context

Three apps will render the same product (Northstar Analytics). For the
comparison to be honest, the differences between them must come from the
frameworks, not from diverging data shapes, endpoints or error handling.

## Decision

- `packages/api-client` is the single source of truth for the API contract:
  zod schemas, inferred TypeScript types, and a framework-agnostic fetch
  client.
- `apps/api` (Hono) **validates against the same schemas** — including error
  responses, which pass through `apiErrorSchema` on the way out.
- The three dashboards import the same package; each wraps it with its own
  idiomatic state layer (TanStack Query / Angular signals + resources /
  React Server Components).

## Consequences

- Contract drift fails loudly: the server won't emit, nor will a client
  accept, a payload that violates the shared schemas — and CI runs tests on
  both sides of the contract.
- New endpoints require one change in one package instead of three app
  copies.
- The fetch client is intentionally transport-only: no shared state layer,
  because comparing state management is the point of the showcase.
