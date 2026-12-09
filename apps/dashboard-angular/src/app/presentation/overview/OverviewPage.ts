import { Component, inject, resource } from '@angular/core';

import { GetOverviewUseCase } from '../../domain/usecases/get-overview.usecase';
import { ErrorState } from '../components/ErrorState';
import { KpiCard } from '../components/KpiCard';
import { LoadingState } from '../components/LoadingState';
import { RevenueChart } from '../charts/RevenueChart';
import { StatusDonut } from '../charts/StatusDonut';
import { formatCurrency, formatPercent } from '../lib/format';
import { ThemeStore } from '../theme-store';

@Component({
  selector: 'app-overview-page',
  imports: [KpiCard, LoadingState, ErrorState, RevenueChart, StatusDonut],
  template: `
    @if (overview.isLoading()) {
      <app-loading-state label="Loading overview…" />
    } @else if (overview.error(); as error) {
      <app-error-state message="Could not load metrics from the API." (retry)="overview.reload()" />
    } @else if (overview.value(); as data) {
      <div class="space-y-8">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight">Overview</h1>
          <p class="mt-1 text-sm text-text-muted">Monthly health of the Northstar demo dataset.</p>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <app-kpi-card label="MRR" [value]="formatCurrency(data.kpis.mrr)" />
          <app-kpi-card label="Active customers" [value]="data.kpis.activeCustomers" />
          <app-kpi-card label="Churn rate" [value]="formatPercent(data.kpis.churnRate)" />
          <app-kpi-card label="New this month" [value]="data.kpis.newThisMonth" />
        </div>

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <app-revenue-chart [series]="data.revenueSeries" [theme]="themeStore.theme()" />
          <app-status-donut [breakdown]="data.statusBreakdown" [theme]="themeStore.theme()" />
        </div>
      </div>
    }
  `,
})
export class OverviewPage {
  private readonly getOverview = inject(GetOverviewUseCase);
  protected readonly themeStore = inject(ThemeStore);

  protected readonly overview = resource({ loader: () => this.getOverview.execute() });
  protected readonly formatCurrency = formatCurrency;
  protected readonly formatPercent = formatPercent;
}
