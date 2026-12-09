# @northstar/site

The personal site that tells the project's story — built with **Astro 7**:
the landing page, the per-app writeups and the cross-framework comparison.
Static, fast, and sharing the same design tokens as the three dashboards.

## What's in here

- `/` — the thesis, the three demo cards, how the repo is built, about (TODO
  placeholders) and contact.
- `/comparison` — the matrix (server state, forms, composition roots,
  guards, bundles, testing) with real code from all three apps, plus
  "what I'd choose, and when".
- `/demos/react` · `/demos/angular` · `/demos/next` — one writeup per app,
  written from what actually happened while building them.
- `/blog` — Content Collections wired, deliberately empty (a shipped site
  with no abandoned blog beats a blog graveyard).
- `src/data/demos.ts` — the single source of truth for the apps' stack,
  metrics and links; the landing grid and writeups derive from it.

## Development

```bash
pnpm --filter @northstar/site dev       # http://localhost:4321
pnpm --filter @northstar/site build     # static output in dist/
```

## Tests

```bash
pnpm --filter @northstar/site test:e2e   # Playwright + axe (6)
```

Smoke suite against the production build: every page renders, the demo
cards link to the three writeups, zero axe violations on home, comparison
and writeups, and unknown routes hit the 404 page.

## Notes

- `astro preview` in v7 runs as a background daemon; E2E serves `dist/`
  with `http-server` instead (predictable in CI, serves `404.html` too).
- The theme bootstrap script and the `ns-theme` storage key match the
  dashboards, so the whole family switches light/dark consistently.
- Deploy URLs for the demos are `null` on purpose until the deploy phase
  pins the Vercel projects; the landing renders "Live demo — soon".
