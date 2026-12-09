import { KpiCard } from "@/presentation/components/KpiCard";
import { RevenueChart } from "@/presentation/charts/RevenueChart";
import { StatusDonut } from "@/presentation/charts/StatusDonut";
import { createServerDependencies } from "@/di/server";
import { formatCurrency, formatPercent } from "@/presentation/lib/format";

/**
 * Overview: a SERVER page. Data flows datasource → repository → use case →
 * page (the strict RSC mapping); charts hydrate as client islands.
 *
 * No `'use cache'` here on purpose: every byte of this page is scoped to the
 * visitor's auth token (read from cookies), so it is request-dynamic by
 * nature. Caching in Next 16 applies to token-independent output — knowing
 * what NOT to cache is part of the demo.
 */
export default async function OverviewPage() {
  const deps = await createServerDependencies();
  const data = await deps.overview.execute();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-text-muted">
          Monthly health of the Northstar demo dataset.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="MRR" value={formatCurrency(data.kpis.mrr)} />
        <KpiCard label="Active customers" value={data.kpis.activeCustomers} />
        <KpiCard label="Churn rate" value={formatPercent(data.kpis.churnRate)} />
        <KpiCard label="New this month" value={data.kpis.newThisMonth} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RevenueChart series={data.revenueSeries} />
        <StatusDonut breakdown={data.statusBreakdown} />
      </div>
    </div>
  );
}
