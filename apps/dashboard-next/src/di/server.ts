import { cookies } from "next/headers";

import { createAppDependencies, API_URL } from "./container";
import { TOKEN_COOKIE } from "../presentation/auth/token-store";

/**
 * Composition root for the SERVER runtime (RSC pages). The request's token
 * cookie is captured per call — RSC data loading flows through the same
 * domain use cases as everything else.
 */
export async function createServerDependencies() {
  const jar = await cookies();
  const token = jar.get(TOKEN_COOKIE)?.value ?? null;
  return createAppDependencies(API_URL, () => token);
}
