# 3. Simulated JWT auth (no external identity provider)

Date: 2026-12-09

## Status

Accepted

## Context

The dashboards need protected routes so each framework can demonstrate its
idiomatic guard mechanism (React Router guards, Angular route guards,
Next.js `proxy.ts` middleware). Real identity providers (Auth0, Clerk…)
add billing, vendor lock-in and opaque UIs — none of which this showcase
is about.

## Decision

The API issues its own HS256 JWTs signed with `jose`:

- `POST /auth/login` checks credentials against a fixed in-memory user and
  returns a 24h token. Plaintext passwords in the seed are deliberate and
  documented — this is a frontend showcase, not a production backend.
- `JWT_SECRET` is read from the environment; the API refuses to boot in
  production without it.
- All `/customers` and `/metrics` routes require the bearer token.

## Consequences

- Each dashboard implements a real token lifecycle: store, attach, guard,
  401 handling — the comparability we want.
- No third-party dependency, cost or consent screens; the demo credentials
  are public in the README.
- Not production-grade auth by design: the README and this ADR say so
  explicitly, so no reviewer mistakes it for a security claim.
