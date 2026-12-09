import { createAppDependencies, API_URL } from "./container";
import { getBrowserToken } from "../presentation/auth/token-store";

/**
 * Composition root for the CLIENT runtime (interactive islands). Client
 * components hydrate against the same use cases the server used.
 */
export const clientContainer = createAppDependencies(API_URL, getBrowserToken);
