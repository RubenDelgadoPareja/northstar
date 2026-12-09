// Vercel serverless entry. Uses the Web-standard handler signature
// (GET/POST/PATCH/DELETE with Request -> Response) — the runtime's
// recommended form for Node functions; a bare `export default` is
// invoked with the legacy (req, res) signature, which breaks Hono.
// Locally, `pnpm dev` boots src/dev-server.ts instead.
import { createApp } from "../dist/app.js";

const app = createApp();

function handle(request) {
  return app.fetch(request);
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle; // CORS preflights
