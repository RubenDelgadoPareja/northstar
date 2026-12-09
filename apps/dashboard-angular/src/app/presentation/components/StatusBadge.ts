import { Component, input } from '@angular/core';

import type { CustomerStatus } from '../../domain/entities';

const styles: Record<CustomerStatus, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-accent-100 text-accent-700' },
  trial: { label: 'Trial', className: 'bg-accent-50 text-accent-800' },
  churned: { label: 'Churned', className: 'bg-danger/10 text-danger' },
};

@Component({
  selector: 'app-status-badge',
  template: `
    <span
      class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium {{
        styles[status()].className
      }}"
    >
      {{ styles[status()].label }}
    </span>
  `,
})
export class StatusBadge {
  readonly status = input.required<CustomerStatus>();
  protected readonly styles = styles;
}
