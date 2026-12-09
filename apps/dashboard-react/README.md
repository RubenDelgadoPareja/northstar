# @northstar/dashboard-react

Northstar Analytics built as a **React 19 single-page app**: Vite, React
Router, TanStack Query for server state, React Hook Form + zod for forms.
Same product, same shared contract (`@northstar/api-client`), same design
tokens as the Angular and Next.js siblings.

## Implementation notes (the point of the showcase)

- **Server state lives in TanStack Query**; nothing server-shaped is stored in
  component state. Mutations invalidate list queries, so edits anywhere
  re-render everywhere.
- **Forms validate with the API's own zod schema** (`customerInputSchema`) —
  the client and the server literally cannot disagree about what a valid
  customer is.
- **Auth**: the JWT is kept in `localStorage` (documented trade-off — no
  refresh flow to protect in a simulated API). A global `QueryCache` error
  handler logs the user out on any 401.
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
pnpm --filter @northstar/dashboard-react test        # Vitest + Testing Library
pnpm --filter @northstar/dashboard-react test:e2e    # Playwright + axe (real API)
```

E2E boots the built API (`apps/api/dist/dev-server.js`) and a production
preview of this app — no mocks: guards, CRUD and a11y are tested against the
same pair that will be deployed.
