import { useOverview } from "@/api/metrics";
import { ErrorState } from "@/components/ErrorState";
import { KpiCard } from "@/components/KpiCard";
import { LoadingState } from "@/components/LoadingState";
import { RevenueChart } from "@/components/charts/RevenueChart";
import { StatusDonut } from "@/components/charts/StatusDonut";
import { useTheme } from "@/theme/theme";
import { formatCurrency, formatPercent } from "@/lib/format";

export function OverviewPage() {
  const overview = useOverview();
  const { theme } = useTheme();

  if (overview.isPending) {
    return <LoadingState label="Loading overview…" />;
  }

  if (overview.isError) {
    return (
      <ErrorState
        message="Could not load metrics from the API."
        onRetry={() => void overview.refetch()}
      />
    );
  }

  const { kpis, revenueSeries, statusBreakdown } = overview.data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-text-muted">
          Monthly health of the Northstar demo dataset.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="MRR" value={formatCurrency(kpis.mrr)} />
        <KpiCard label="Active customers" value={kpis.activeCustomers} />
        <KpiCard label="Churn rate" value={formatPercent(kpis.churnRate)} />
        <KpiCard label="New this month" value={kpis.newThisMonth} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <RevenueChart series={revenueSeries} theme={theme} />
        <StatusDonut breakdown={statusBreakdown} theme={theme} />
      </div>
    </div>
  );
}
