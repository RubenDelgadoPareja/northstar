import { Component, input } from '@angular/core';

@Component({
  selector: 'app-kpi-card',
  template: `
    <div class="rounded-lg border border-border bg-surface p-5 shadow-sm">
      <p class="text-sm font-medium text-text-muted">{{ label() }}</p>
      <p class="mt-1 text-3xl font-semibold tracking-tight">{{ value() }}</p>
      @if (hint(); as hint) {
        <p class="mt-1 text-sm text-text-muted">{{ hint }}</p>
      }
    </div>
  `,
})
export class KpiCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input<string | undefined>(undefined);
}
