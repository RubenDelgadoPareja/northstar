import {
  ArcElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import {
  Component,
  type ElementRef,
  type OnDestroy,
  effect,
  input,
  viewChild,
} from '@angular/core';

import type { SeriesPoint } from '../../domain/entities';
import { cssVar } from './chart-utils';
import { formatCurrency } from '../lib/format';

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  ArcElement,
  DoughnutController,
  Filler,
  Tooltip,
  Legend,
);

@Component({
  selector: 'app-revenue-chart',
  template: `
    <section aria-label="Monthly revenue" class="rounded-lg border border-border bg-surface p-5">
      <h2 class="text-sm font-semibold text-text-muted">Revenue (last 12 months)</h2>
      <canvas
        #canvas
        role="img"
        aria-label="Line chart of monthly revenue for the last 12 months"
        class="mt-2"
      ></canvas>
    </section>
  `,
})
export class RevenueChart implements OnDestroy {
  readonly series = input.required<readonly SeriesPoint[]>();
  readonly theme = input.required<string>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart;

  constructor() {
    effect(() => {
      const series = this.series();
      this.theme(); // keyed on theme: restyles charts when it flips
      this.chart?.destroy();

      const lineColor = cssVar('--ns-chart-1');
      const gridColor = cssVar('--ns-border');
      const textColor = cssVar('--ns-text-muted');

      this.chart = new Chart(this.canvas().nativeElement, {
        type: 'line',
        data: {
          labels: series.map((point) => point.month),
          datasets: [
            {
              label: 'Revenue',
              data: series.map((point) => point.revenue),
              borderColor: lineColor,
              backgroundColor: `${lineColor}22`,
              fill: true,
              tension: 0.3,
              pointRadius: 0,
              borderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (item) => ` ${formatCurrency(Number(item.raw))}`,
              },
            },
          },
          scales: {
            x: { grid: { color: gridColor }, ticks: { color: textColor } },
            y: {
              grid: { color: gridColor },
              ticks: {
                color: textColor,
                callback: (value) => formatCurrency(Number(value)),
              },
            },
          },
        },
      });
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
