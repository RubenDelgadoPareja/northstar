/**
 * The three showcase apps, data-driven so the landing grid and the writeups
 * always agree with each other (and with what is actually deployed).
 */

// Deploy URLs are pinned to the Vercel projects (phase 6 complete).
export const repoBaseUrl = "https://github.com/RubenDelgadoPareja/northstar";

export interface DemoApp {
  id: "react" | "angular" | "next";
  title: string;
  tagline: string;
  stack: string[];
  summary: string;
  highlights: string[];
  metrics: { unitTests: number; e2eTests: number };
  deployUrl: string | null;
  sourcePath: string;
}

export const demos: DemoApp[] = [
  {
    id: "react",
    title: "Northstar · React",
    tagline: "Single-page app",
    stack: ["React 19", "Vite", "React Router 7", "TanStack Query 5", "RHF 7 + zod", "Tailwind v4"],
    summary:
      "The pure-client take: a hand-wired composition root, server state in TanStack Query wrapping use cases, forms that validate with the API's own contract schema.",
    highlights: [
      "Manual composition root (src/di/container.ts) — every dependency visible",
      "Global 401 handler: any expired token logs the user out cleanly",
      "Charts split into their own vendor chunk (186 KB, cached forever)",
    ],
    metrics: { unitTests: 28, e2eTests: 13 },
    deployUrl: "https://northstar-react-ruben051199-8386s-projects.vercel.app",
    sourcePath: "apps/dashboard-react",
  },
  {
    id: "angular",
    title: "Northstar · Angular",
    tagline: "Signals-first SPA",
    stack: [
      "Angular 22",
      "Signal Forms",
      "resource()",
      "zoneless",
      "InjectionTokens",
      "Tailwind v4",
    ],
    summary:
      "The same product with Angular's idioms: the domain became InjectionToken bindings and factory-wired use cases, server state is resource(), forms are the v22-stable Signal Forms API.",
    highlights: [
      "The domain layer was ported byte-for-byte from the React app and passes the same tests",
      "Signal Forms (form() + [formField]) with native validators; business rules stay in use cases",
      "Every page lazy-loads via loadComponent — Chart.js ships only with the overview chunk",
    ],
    metrics: { unitTests: 16, e2eTests: 13 },
    deployUrl: "https://northstar-angular-ruben051199-8386s-projects.vercel.app",
    sourcePath: "apps/dashboard-angular",
  },
  {
    id: "next",
    title: "Northstar · Next.js",
    tagline: "Server-first RSC",
    stack: [
      "Next.js 16.5",
      "RSC + PPR",
      "Turbopack",
      "proxy.ts guard",
      "TanStack islands",
      "Tailwind v4",
    ],
    summary:
      "The server-first take: pages load through the use cases on the server, interactive islands hydrate against the same use cases, and proxy.ts guards every route.",
    highlights: [
      "Two composition roots — an async cookie-scoped factory for RSC, a singleton for islands",
      "The caching decision: 'use cache' rejected honestly (token-scoped pages), PPR kept for detail routes",
      "Customer detail renders as ◐ Partial Prerender: static shell, dynamic content streamed",
    ],
    metrics: { unitTests: 18, e2eTests: 13 },
    deployUrl: "https://northstar-next-ruben051199-8386s-projects.vercel.app",
    sourcePath: "apps/dashboard-next",
  },
];
