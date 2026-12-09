# @northstar/dashboard-angular

Northstar Analytics built as an **Angular 22 SPA**: zoneless, signals everywhere,
stable **Signal Forms**, `resource()` for server state, lazy routes. Same
product, same shared contract, same design tokens and the same Clean
Architecture layers as the React sibling — see
`docs/adr/0004-clean-architecture-layers.md`.

## Architecture

```
src/app/
├── domain/          PORTED FROM THE REACT APP UNCHANGED (framework-agnostic:
│                    entities, policies, repository contracts, use cases)
├── data/            ApiDataSource + repository implementations (also unchanged)
├── di/              composition root — Angular's DI, idiomatic wiring:
│                    InjectionTokens for domain contracts, factories for
│                    use cases so the domain never imports Angular
└── presentation/    standalone components + signal view models
```

Where the stacks genuinely differ (the point of the showcase):

- **Composition root**: React hand-wires a `container.ts`; Angular binds the
  domain's repository contracts to `InjectionToken`s and constructs use cases
  via `useFactory` — the domain itself imports nothing Angular.
- **Server state**: `resource({ params, loader })` — the reactive primitive
  the React app gets from TanStack Query, expressed with signals.
- **Forms**: the v22-stable **Signal Forms** API (`form()` + `[formField]`,
  native validators, typed model); business rules still live in the use cases.
- **Routes**: every page lazy-loads (`loadComponent`), so Chart.js lives in its
  own chunk — Angular's declarative answer to the React app's manualChunks.
- **Guards**: functional `CanActivateFn` guards returning `UrlTree`s.

### Business rules (identical in all three apps)

- **Trial customers cannot carry revenue** — enforced in the use cases.
- **Deleting an active, revenue-bearing customer requires explicit
  confirmation** — the domain throws, the view model opens the dialog only
  when the rule fires.

## Development

```bash
pnpm --filter @northstar/api dev               # API on :8787 (required)
pnpm --filter @northstar/dashboard-angular start   # app on :4200
```

Demo credentials are pre-filled on the login page.

## Tests

```bash
pnpm --filter @northstar/dashboard-angular test       # Vitest via the CLI (16)
pnpm --filter @northstar/dashboard-angular test:e2e  # Playwright + axe (13)
```

The domain's policies and use cases were ported from the React app and pass
under Angular's Vitest runner without a single change — that portability is
the architecture working as designed. E2E mirrors the React suite 1:1 (same
selectors, same stability patterns) against the built API + production build.
