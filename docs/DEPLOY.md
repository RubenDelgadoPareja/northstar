# Deploy runbook (phase 6)

Five Vercel projects from this one repo. Create them **in order** — the
dashboards need the API's final URL for their env vars.

All projects: Framework preset auto-detected from the root directory; install
command autodetected (pnpm workspaces, Node 24).

## 1. `northstar-api` (create first)

| Setting | Value |
| --- | --- |
| Root directory | `apps/api` |
| Build command | _none needed_ (the function at `api/index.ts` imports `src/` directly) |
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
| Environment | _none_ — `resolveApiUrl()` in `src/app/di/providers.ts` hardcodes the API origin; **edit it if the final API URL differs from `https://northstar-api.vercel.app`** |

## 4. `northstar-next`

| Setting | Value |
| --- | --- |
| Root directory | `apps/dashboard-next` |
| Framework | Next.js (auto) |
| Environment | `API_URL` = the API's final URL from step 1 |

## 5. The personal site (create last)

| Setting | Value |
| --- | --- |
| Root directory | `apps/site` |
| Framework | Astro (auto) |
| Environment | _none_ |

Desired project name: `rubendelgado` → `rubendelgado.vercel.app` (if taken,
pick the closest and update the README + repo description afterwards).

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
- The Angular and Next apps set `installCommand` to
  `pnpm install --no-frozen-lockfile` in their `vercel.json`: Vercel runs the
  install from the app's root directory, where pnpm's frozen check compares
  against the virtual store state instead of the (verified-correct) lockfile
  importer. The lockfile itself is accurate; the flag only skips the
  confused subdir check.
