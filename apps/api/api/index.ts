import { handle } from "hono/vercel";

import { createApp } from "../src/app";

// Vercel serverless entry: the platform bundles this function (and its TS
// imports) automatically. Locally, `pnpm dev` boots src/dev-server.ts.
export default handle(createApp());
