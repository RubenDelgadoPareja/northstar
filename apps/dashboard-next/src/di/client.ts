import { createAppDependencies } from "./container";
import { getBrowserToken } from "../presentation/auth/token-store";

/**
 * Composition root for the CLIENT runtime (interactive islands). Client
 * components hydrate against the same use cases the server used.
 *
 * `API_URL` (server-only) never reaches the browser bundle — Next inlines
 * only NEXT_PUBLIC_* vars — so the client reads its own public variable,
 * falling back to local development otherwise.
 */
const browserApiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8787";

export const clientContainer = createAppDependencies(browserApiUrl, getBrowserToken);
