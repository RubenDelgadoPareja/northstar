# Northstar

**One SaaS dashboard, built three times — React, Angular and Next.js —
against a single shared API.** Plus the personal site that tells that story,
built with Astro.

This repo is a senior frontend showcase. The thesis is not "I can use four
frameworks"; it is **"I can tell you exactly what each one costs and buys
you"** — so the same product is implemented with each framework's idiomatic
state management, routing, forms and guards, and the comparison is written
down in the [writeups](#roadmap) rather than left to vibes.

**Live:** [site and comparison](https://northstar-rubendelgado.vercel.app) ·
[React](https://northstar-react-ruben051199-8386s-projects.vercel.app) ·
[Angular](https://northstar-angular-ruben051199-8386s-projects.vercel.app) ·
[Next.js](https://northstar-next-ruben051199-8386s-projects.vercel.app)

## Status

| Phase | Scope                                                            | State   |
| ----- | ---------------------------------------------------------------- | ------- |
| 1     | Monorepo, shared zod contract, Hono API + JWT, design tokens, CI | ✅ done |
| 2     | React 19 SPA (Vite + Router + TanStack Query)                    | ✅ done |
| 3     | Angular 22 SPA (signals, zoneless, Signal Forms)                 | ✅ done |
| 4     | Next.js 16 (App Router, RSC, PPR, `proxy.ts` guard)              | ✅ done |
| 5     | Astro site + comparative writeups + a11y/perf budgets            | ✅ done |
| 6     | Vercel deploy, GitHub profile polish, launch                     | ✅ done |

All three dashboards follow the same Clean Architecture — see
`docs/adr/0004-clean-architecture-layers.md` and the site's
[comparison page](apps/site/src/pages/comparison.astro).

## Repository layout

```
apps/
  api/               Hono API: deterministic dataset, JWT auth, shared zod contract
  dashboard-react/   React 19 SPA
  dashboard-angular/ Angular 22 SPA
  dashboard-next/    Next.js 16 RSC app
  site/              Astro personal site + writeups + comparison
packages/
  api-client/        zod schemas + types + fetch client — THE contract
  design-tokens/     semantic CSS custom properties + Tailwind v4 bridge
  test-utils/        shared fixtures and factories
  eslint-config/     shared ESLint base config
```

Architecture decisions are recorded as lightweight ADRs in `docs/adr/`.

## Quality bar

Every app and package ships with, from day one:

- **TypeScript strict** (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`)
- **Vitest** unit tests; **Playwright** E2E + axe-core a11y checks per app (as each app lands)
- **GitHub Actions CI**: lint → typecheck → test → build, via Turborepo task graph
- **Contract tests on both sides of the API** (`api-client` and `api` share one zod source of truth)
- **Lighthouse budgets ≥ 95** documented per app (enforced in phase 5)

## Getting started

```bash
pnpm install
pnpm dev:api        # http://localhost:8787 — demo@northstar.dev / northstar-demo
pnpm test           # unit tests across the workspace
pnpm lint && pnpm typecheck && pnpm build
```

Requires pnpm ≥ 10 and a Node version the Angular CLI accepts: 22.22.3+,
24.15.0+ or 26+ (`nvm install` picks the one in `.nvmrc`).

## Why these choices

- **pnpm workspaces + Turborepo** — 2026 consensus for a JS/TS monorepo of
  this size; free remote caching via Vercel, low lock-in.
- **One zod contract package** — the three dashboards can't drift; the
  comparison stays framework-vs-framework.
- **Simulated JWT auth** — guards in all three frameworks without vendor
  lock-in; deliberately not production-grade, see
  `docs/adr/0003-simulated-jwt-auth.md`.
- **Chart.js everywhere** — chart rendering is not what's being compared.
- **Design tokens + Tailwind v4** — one visual language across four apps,
  dark mode included.

## License

MIT — see [LICENSE](./LICENSE).
