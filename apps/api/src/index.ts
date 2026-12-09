import { handle } from "hono/vercel";

import { createApp } from "./app.js";

// Serverless entry (Vercel Node runtime). For local dev run `pnpm dev`,
// which boots src/dev-server.ts instead.
export default handle(createApp());
