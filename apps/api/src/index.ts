import { createApp } from "./app.js";

// Vercel's Hono preset auto-detects this file and serves `/` from it, so it
// must export the app itself: hono/vercel's `handle()` as a default export is
// invoked with the legacy (req, res) signature and crashes. Every other path
// goes through api/index.mjs. For local dev run `pnpm dev` (src/dev-server.ts).
export default createApp();
