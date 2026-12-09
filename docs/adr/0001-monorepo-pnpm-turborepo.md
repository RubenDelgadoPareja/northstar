# 1. Monorepo with pnpm workspaces + Turborepo

Date: 2026-12-09

## Status

Accepted

## Context

The project needs to host a personal site (Astro), three dashboard apps
(React, Angular, Next.js), one shared API and several shared packages
(design tokens, API contract, test utils). The choice of monorepo tooling
defines the day-to-day developer experience and what CI can cache.

Late-2026 community consensus (see `README` references) is:

- Start from plain **pnpm workspaces** as the base.
- Layer a task runner on top: **Turborepo** for JS/TS-only monorepos under
  ~15 packages; Nx when you need module boundaries, code generation or
  polyglot tooling at scale.
- Turborepo has low lock-in (delete `turbo.json` and you are back to plain
  package scripts) and free remote caching via Vercel, where we already host.

## Decision

pnpm workspaces + Turborepo. One repo, one pipeline, one story on GitHub:
`lint`, `typecheck`, `test` and `build` are Turborepo tasks run in CI, with
`dependsOn: ["^build"]` where a consumer needs its dependencies built first.

## Consequences

- A reviewer sees the whole comparison in one place — the strongest signal
  this repo can send.
- No Nx module boundaries: we enforce package boundaries by convention
  (documented in the root README) instead of generators.
- Adding Nx later is possible but unlikely to be needed at this size.
