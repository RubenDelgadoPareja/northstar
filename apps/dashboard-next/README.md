# @northstar/dashboard-next

Northstar Analytics built with **Next.js 16.5 (App Router, Turbopack, React 19)**: Server Components for data loading, small client islands for
interaction, `proxy.ts` (the middleware replacement) as the auth guard.
Same product, same shared contract, same Clean Architecture layers as the
React and Angular siblings — see `docs/adr/0004-clean-architecture-layers.md`.

## Architecture

```
src/
├── domain/  data/    PORTED FROM THE REACT APP UNCHANGED (third copy,
│                    still passing the same tests — portability proven)
├── di/              TWO composition roots — the Next.js twist:
│   ├── server.ts     async factory: reads the request's token cookie and
│   │                 hands it to the datasource (used by RSC pages)
│   └── client.ts     singleton for the interactive islands
└── presentation/    server pages + client islands
```

The strict RSC mapping (settled by design):

- **Server Components** flow datasource → repository → use case → page.
  The dashboard shell's user, the overview KPIs, the customers first page
  and the customer record all load server-side through the domain.
- **Client islands** hydrate with the SAME use cases via the client
  composition root: the table's filters/sorting/pagination (TanStack Query
  seeded with server `initialData`), forms (RHF + the contract schema),
  deletion (the domain decides whether to ask for confirmation).
- **Auth**: a session cookie shared by `proxy.ts` (route guard) and the
  server composition root. The React/Angular apps keep the token in
  storage; Next's guard needs it on the request — the cookie is the
  idiomatic carrier here.

### The caching decision (read this before reviewing)

This app intentionally does NOT use `'use cache'`: every page's data is
scoped to the visitor's auth token (read via `cookies()`), which Next 16's
cache model excludes by design. Cache Components are enabled (the v16.5
default) and the build output shows what that buys anyway — the customer
detail routes render as **◐ Partial Prerender** (static shell + dynamic
content streamed), while the token-scoped pages render as blocking SSR
(`export const instant = false` on the shell layout, one declaration for
the whole group). Knowing what not to cache is part of the showcase.

### Business rules (identical in all three apps)

- **Trial customers cannot carry revenue** — enforced in the use cases.
- **Deleting an active, revenue-bearing customer requires explicit
  confirmation** — the domain throws, the island opens the dialog.

## Development

```bash
pnpm --filter @northstar/api dev               # API on :8787 (required)
pnpm --filter @northstar/dashboard-next dev    # app on :3000
```

Demo credentials are pre-filled on the login page.

## Tests

```bash
pnpm --filter @northstar/dashboard-next test       # Vitest (18)
pnpm --filter @northstar/dashboard-next test:e2e   # Playwright + axe (13)
```

E2E mirrors the React and Angular suites 1:1 against the built API +
production server (`next start`).
