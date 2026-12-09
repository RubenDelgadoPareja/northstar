# @northstar/dashboard-react

Northstar Analytics built as a **React 19 single-page app**: Vite, React
Router, TanStack Query for server state, React Hook Form + zod for forms.
Same product, same shared contract (`@northstar/api-client`), same design
tokens and the same Clean Architecture layers as the Angular and Next.js
siblings — see `docs/adr/0004-clean-architecture-layers.md`.

## Architecture

```
src/
├── domain/          entities (contract types), business rules (policies),
│                    repository contracts and use cases
├── data/            ApiDataSource (the only HTTP module) + repository impls
├── di/              composition root — the only place layers are wired
└── presentation/    views + view models, organised by feature
```

Dependency direction: `presentation → domain ← data`. View models are custom
hooks; TanStack Query wraps USE CASES (`queryFn: () => useCase.execute()`),
so cache, retries and invalidation stay idiomatic while all data access flows
through the domain.

### Business rules (identical in all three apps)

- **Trial customers cannot carry revenue** — enforced on create and on the
  _merged_ state in update, as typed domain errors.
- **Deleting an active, revenue-bearing customer requires explicit
  confirmation** — the confirmation dialog only appears when the rule says so.

## Implementation notes (the point of the showcase)

- **Forms validate with the API's own zod schema** (`customerInputSchema`) —
  format validation at the view, business rules at the domain.
- **Auth**: JWT kept in `localStorage` (documented trade-off — no refresh flow
  to protect in a simulated API). A global `QueryCache` error handler logs the
  user out on any 401.
- **Charts** read their colors from the shared design tokens via
  `getComputedStyle`, so light/dark switching restyles them with zero
  `dark:` variants.
- **Accessibility**: semantic table with `aria-sort`, labelled inputs with
  `aria-invalid`/`aria-describedby`, a native `<dialog>` for delete
  confirmation — enforced by jsx-a11y lint rules and axe in E2E.

## Development

```bash
pnpm --filter @northstar/api dev          # API on :8787 (required)
pnpm --filter @northstar/dashboard-react dev   # app on :5173
```

Demo credentials are pre-filled on the login page.

## Tests

```bash
pnpm --filter @northstar/dashboard-react test        # Vitest + Testing Library (28)
pnpm --filter @northstar/dashboard-react test:e2e   # Playwright + axe (13, real API)
```

E2E boots the built API (`apps/api/dist/dev-server.js`) and a production
preview of this app — no mocks. E2E tests are autonomous: unique entity
names per run, waits on the target route before filling, so they never
depend on leftover backend state.
