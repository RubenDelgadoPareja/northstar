import type { Customer, Overview, SeriesPoint } from "@northstar/api-client";

/** Deterministic PRNG: every environment and test run sees the same dataset. */
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COMPANIES = [
  "Acme Corp",
  "Globex",
  "Initech",
  "Umbrella",
  "Soylent",
  "Hooli",
  "Vandelay",
  "Massive Dynamic",
  "Stark Industries",
  "Wayne Enterprises",
  "Cyberdyne",
  "Tyrell",
  "Aperture Science",
  "Wonka",
  "Duff",
  "Bluth Company",
  "Pied Piper",
  "Dunder Mifflin",
] as const;

const FIRST_NAMES = [
  "Ada",
  "Grace",
  "Alan",
  "Edsger",
  "Barbara",
  "Donald",
  "Radia",
  "Margaret",
  "Dennis",
  "Frances",
  "Ken",
  "Katherine",
] as const;

const LAST_NAMES = [
  "Lovelace",
  "Hopper",
  "Turing",
  "Dijkstra",
  "Liskov",
  "Knuth",
  "Perlman",
  "Hamilton",
  "Ritchie",
  "Allen",
  "Thompson",
  "Johnson",
] as const;

const COUNTRIES = ["US", "MX", "ES", "AR", "CO", "DE", "FR", "BR", "GB", "CA"] as const;

const SEED_COUNT = 64;
const DAY = 24 * 60 * 60 * 1000;

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export interface Db {
  customers: Customer[];
}

/** Builds the deterministic in-memory dataset. */
export function createDb(seed = 42): Db {
  const rand = mulberry32(seed);
  const now = Date.now();
  const customers: Customer[] = [];

  for (let i = 0; i < SEED_COUNT; i++) {
    const company = `${COMPANIES[i % COMPANIES.length]} ${["LLC", "Inc", "Labs", "Group"][i % 4]!}`;
    const contactName = `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i * 3) % LAST_NAMES.length]!}`;
    const status = rand() < 0.7 ? "active" : rand() < 0.5 ? "churned" : "trial";
    const mrr = status === "active" ? 100 * (1 + Math.floor(rand() * 45)) : 0;
    const createdAt = new Date(now - Math.floor(rand() * 720) * DAY).toISOString();

    customers.push({
      id: crypto.randomUUID(),
      company,
      contactName,
      email: `${slug(company)}@example.test`,
      country: COUNTRIES[i % COUNTRIES.length]!,
      status,
      mrr,
      createdAt,
    });
  }

  return { customers };
}

/**
 * Overview metrics are derived from the current dataset — so CRUD mutations
 * in any dashboard app are reflected in every other dashboard immediately.
 * The `churned` series values are synthetic (kept deterministic for charts).
 */
export function getOverview(customers: Customer[]): Overview {
  const rand = mulberry32(1337);
  const now = new Date();
  const active = customers.filter((c) => c.status === "active");
  const churned = customers.filter((c) => c.status === "churned");
  const thisMonth = monthKey(now);

  const months: string[] = [];
  for (let i = 11; i >= 0; i--) {
    months.push(monthKey(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1))));
  }

  const revenueSeries: SeriesPoint[] = months.map((month) => {
    const monthEnd = new Date(`${month}-01T00:00:00.000Z`);
    monthEnd.setUTCMonth(monthEnd.getUTCMonth() + 1);
    const revenue = active
      .filter((c) => new Date(c.createdAt).getTime() < monthEnd.getTime())
      .reduce((sum, c) => sum + c.mrr, 0);
    return {
      month,
      revenue,
      newCustomers: customers.filter((c) => c.createdAt.slice(0, 7) === month).length,
      churned: Math.floor(rand() * 3),
    };
  });

  return {
    kpis: {
      mrr: active.reduce((sum, c) => sum + c.mrr, 0),
      activeCustomers: active.length,
      churnRate: customers.length === 0 ? 0 : churned.length / customers.length,
      newThisMonth: customers.filter((c) => c.createdAt.slice(0, 7) === thisMonth).length,
    },
    revenueSeries,
    statusBreakdown: (["active", "churned", "trial"] as const).map((status) => ({
      status,
      count: customers.filter((c) => c.status === status).length,
    })),
  };
}
