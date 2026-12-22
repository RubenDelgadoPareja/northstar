# Deploy runbook (phase 6)

Five Vercel projects from this one repo. Create them **in order** — the
dashboards need the API's final URL for their env vars.

All projects: Framework preset auto-detected from the root directory; install
command autodetected (pnpm workspaces, Node 24).

## 1. `northstar-api` (create first)

| Setting | Value |
| --- | --- |
| Root directory | `apps/api` |
| Build command | from `vercel.json`: builds `dist/`, which the function at `api/index.mjs` imports |
| Environment | `JWT_SECRET` = any long random string (e.g. `openssl rand -hex 32`) |

Health check after deploy: `curl https://<project>.vercel.app/health` → `{"ok":true}`.
Note the final URL — Vercel appends a suffix if the name is taken.

## 2. `northstar-react`

| Setting | Value |
| --- | --- |
| Root directory | `apps/dashboard-react` |
| Framework | Vite (auto) |
| Environment | `VITE_API_URL` = the API's final URL from step 1 |

## 3. `northstar-angular`

| Setting | Value |
| --- | --- |
| Root directory | `apps/dashboard-angular` |
| Framework | Angular (auto) |
| Environment | _none_ — `resolveApiUrl()` in `src/app/di/providers.ts` hardcodes the API origin; **edit it if the API's final URL changes** (`northstar-api.vercel.app` belongs to someone else) |

## 4. `northstar-next`

| Setting | Value |
| --- | --- |
| Root directory | `apps/dashboard-next` |
| Framework | Next.js (auto) |
| Environment | `API_URL` (server) and `NEXT_PUBLIC_API_URL` (browser islands, inlined at build) = the API's final URL from step 1 |

## 5. The personal site (create last)

| Setting | Value |
| --- | --- |
| Root directory | `apps/site` |
| Framework | Astro (auto) |
| Environment | _none_ |

Vercel project: `site`, served at <https://northstar-rubendelgado.vercel.app>. `rubendelgado.vercel.app` is a
separate portfolio, not this repo. The project's other `*.vercel.app` URLs sit
behind Vercel login (Deployment Protection).

## 6. After the five deploys

1. Fill `deployUrl` for each app in `apps/site/src/data/demos.ts` (the
   landing's "Live demo — soon" buttons become live links), rebuild and
   redeploy the site.
2. Log in to each dashboard with `demo@northstar.dev` / `northstar-demo`
   and smoke the flows (the E2E suites already assert all of them).
3. Confirm the GitHub Actions CI is green on the pushed repo.

## Notes

- The API's CORS already allows any `*.vercel.app` origin (see
  `apps/api/src/app.ts`).
- Vercel's pnpm workspace support reads the root `pnpm-lock.yaml`;
  keep "Root directory" scoped to each app and leave install settings alone.
- `JWT_SECRET` missing makes the API refuse to boot in production
  (fail-fast by design — see `apps/api/src/env.ts`).
- The three dashboards set `installCommand` and `buildCommand` in their
  `vercel.json` to run from the repo root, so the frozen lockfile and the
  workspace dependency graph resolve correctly.
- The React and Angular SPAs rewrite every non-file path to `/index.html`;
  without it, deep links and reloads (`/login`, `/customers`) return 404.
- Angular emits to `dist/dashboard-angular/browser`, hence its explicit
  `outputDirectory`.
