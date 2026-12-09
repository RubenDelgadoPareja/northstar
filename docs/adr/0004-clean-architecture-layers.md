# 4. Clean Architecture layers in every dashboard app

Date: 2026-12-09

## Status

Accepted

## Context

The project's thesis is comparing the same product across React, Angular and
Next.js. Originally each app used its framework's "idiomatic" layering, which
made the comparison about idioms. A stricter, shared architecture makes the
comparison about something more interesting: how the SAME layered design maps
onto three different stacks, while keeping each one's idiomatic server-state
library (TanStack Query / signals & resources / RSC) inside the presentation
layer.

## Decision

Every dashboard app follows the same layering:

```
presentation/   views + view models (framework-specific)
domain/         entities (types), business rules, repository contracts, use cases
data/           datasource (HTTP) + repository implementations
di/             composition root — the only place layers are wired
```

- **Dependency direction**: presentation → domain ← data. The domain owns the
  contracts (`repositories/*`); the data layer implements them. Nothing below
  imports from above (the datasource gets its token provider injected).
- **Entities**: the domain re-exports TYPES from the shared contract package
  (`@northstar/api-client`) instead of duplicating entity definitions. Runtime
  validation already runs at the datasource edge (zod inside the shared
  client). Purism that would triple duplicate `Customer` shapes was rejected.
- **Server-state libraries stay**: view models call use cases through
  `useQuery({ queryFn: () => useCase.execute() })` (or Angular resource /
  RSC equivalents). Cache, retries and invalidation remain each stack's best
  tool — Clean Architecture governs access to the data, not async plumbing.
- **Business rules are real, not ceremony**: (1) trial customers cannot carry
  revenue (enforced on create and on the merged state in update); (2) deleting
  an active revenue-bearing customer requires explicit confirmation (typed
  `DomainError`s; the delete dialog now only appears when it matters).
- **Next.js RSC mapping is strict too**: Server Components flow through
  datasource → repository → use case, and the public writeup will explain
  where the "view model" concept lands in RSC (the page as async presenter).

## Consequences

- Use cases are unit-testable against fake repositories with zero framework
  or HTTP in the way (15 domain tests run in milliseconds).
- Views got thinner; page state moved to view models (custom hooks in React).
- The delete UX changed: cheap deletions skip the confirmation dialog — the
  rule is visible in the product, not just in code.
- A passthrough use case still appears where the product genuinely has no
  rule (login, list, overview) — accepted, documented, and honest.
