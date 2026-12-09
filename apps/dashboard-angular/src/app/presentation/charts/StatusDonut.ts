import { ArcElement, Chart, DoughnutController, Legend, Tooltip } from 'chart.js';
import {
  Component,
  type ElementRef,
  type OnDestroy,
  effect,
  input,
  viewChild,
} from '@angular/core';

import type { Overview } from '../../domain/entities';
import { cssVar } from './chart-utils';

Chart.register(ArcElement, DoughnutController, Tooltip, Legend);

const STATUS_COLORS: Record<string, string> = {
  active: '--ns-chart-1',
  trial: '--ns-chart-3',
  churned: '--ns-chart-2',
};

@Component({
  selector: 'app-status-donut',
  template: `
    <section
      aria-label="Customers by status"
      class="rounded-lg border border-border bg-surface p-5"
    >
      <h2 class="text-sm font-semibold text-text-muted">Customers by status</h2>
      <canvas
        #canvas
        role="img"
        aria-label="Doughnut chart of customer counts by status"
        class="mt-2"
      ></canvas>
    </section>
  `,
})
export class StatusDonut implements OnDestroy {
  readonly breakdown = input.required<Overview['statusBreakdown']>();
  readonly theme = input.required<string>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart?: Chart;

  constructor() {
    effect(() => {
      const breakdown = this.breakdown();
      this.theme();
      this.chart?.destroy();

      const textColor = cssVar('--ns-text-muted');

      this.chart = new Chart(this.canvas().nativeElement, {
        type: 'doughnut',
        data: {
          labels: breakdown.map((item) => item.status),
          datasets: [
            {
              data: breakdown.map((item) => item.count),
              backgroundColor: breakdown.map(
                (item) => cssVar(STATUS_COLORS[item.status] ?? '--ns-chart-1') || '#6366f1',
              ),
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '68%',
          plugins: {
            legend: { position: 'bottom', labels: { color: textColor } },
          },
        },
      });
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
