# @northstar/api

The single API that all three Northstar dashboards (React, Angular, Next.js)
consume. Built with [Hono](https://hono.dev), validated with the shared zod
contract from `@northstar/api-client`, and deployed as a Vercel serverless
function (Node runtime).

The data is an in-memory deterministic dataset — deliberately. The point of
this API is to give the three frontend apps a _realistic but stable_ backend so
the comparison stays framework-vs-framework.

## Endpoints

| Method | Path                | Auth   | Description                                                            |
| ------ | ------------------- | ------ | ---------------------------------------------------------------------- |
| GET    | `/health`           | –      | Public readiness probe                                                 |
| POST   | `/auth/login`       | –      | Returns `{ token, user }`                                              |
| GET    | `/auth/me`          | Bearer | Current user                                                           |
| GET    | `/metrics/overview` | Bearer | KPIs, 12-month series, status breakdown                                |
| GET    | `/customers`        | Bearer | Paginated list; `query`, `status`, `sort`, `order`, `page`, `pageSize` |
| GET    | `/customers/:id`    | Bearer | Single customer                                                        |
| POST   | `/customers`        | Bearer | Create (`201`)                                                         |
| PATCH  | `/customers/:id`    | Bearer | Partial update                                                         |
| DELETE | `/customers/:id`    | Bearer | Delete (`{ ok: true }`)                                                |

Errors always match the shared contract: `{ "error": { "code", "message" } }`.

## Demo credentials

```
email:    demo@northstar.dev
password: northstar-demo
```

## Local development

```bash
pnpm --filter @northstar/api dev   # http://localhost:8787
pnpm --filter @northstar/api test
```

`JWT_SECRET` defaults to an insecure development value; the app refuses to
boot in production without it. Set it in the Vercel project's environment
variables when deploying (see `docs/adr/0003-simulated-jwt-auth.md`).
