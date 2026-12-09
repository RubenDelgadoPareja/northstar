import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import type { Customer, Paginated } from '../../domain/entities';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, formatCurrency } from '../lib/format';

type SortField = 'company' | 'mrr' | 'createdAt';
type SortOrder = 'asc' | 'desc';

const COLUMNS: Array<{ field: SortField; label: string }> = [
  { field: 'company', label: 'Company' },
  { field: 'mrr', label: 'MRR' },
  { field: 'createdAt', label: 'Since' },
];

@Component({
  selector: 'app-customer-table',
  imports: [RouterLink, StatusBadge],
  template: `
    <table class="w-full text-sm">
      <thead class="border-b border-border text-text-muted">
        <tr>
          @for (column of columns; track column.field) {
            <th scope="col" [attr.aria-sort]="ariaSort(column.field)" class="px-4 py-3 text-left">
              <button
                type="button"
                (click)="sortChange.emit(column.field)"
                class="inline-flex items-center gap-1 font-medium hover:text-primary"
                [attr.aria-label]="'Sort by ' + column.label"
              >
                {{ column.label }}
                @if (sort() === column.field) {
                  <span aria-hidden="true">{{ order() === 'asc' ? '↑' : '↓' }}</span>
                }
              </button>
            </th>
          }
          <th scope="col" class="px-4 py-3 text-left font-medium">Status</th>
          <th scope="col" class="px-4 py-3 text-right font-medium">
            <span class="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        @for (customer of page().data; track customer.id) {
          <tr class="border-b border-border last:border-0 hover:bg-surface-muted">
            <td class="px-4 py-3">
              <a [routerLink]="['/customers', customer.id]" class="font-medium hover:text-primary">
                {{ customer.company }}
              </a>
              <p class="text-xs text-text-muted">{{ customer.contactName }}</p>
            </td>
            <td class="px-4 py-3 tabular-nums">{{ formatCurrency(customer.mrr) }}</td>
            <td class="px-4 py-3 text-text-muted">{{ formatDate(customer.createdAt) }}</td>
            <td class="px-4 py-3">
              <app-status-badge [status]="customer.status" />
            </td>
            <td class="px-4 py-3 text-right">
              <a
                [routerLink]="['/customers', customer.id]"
                class="text-text-muted hover:text-primary"
                [attr.aria-label]="'View ' + customer.company"
              >
                View
              </a>
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class CustomerTable {
  readonly page = input.required<Paginated<Customer>>();
  readonly sort = input.required<SortField>();
  readonly order = input.required<SortOrder>();
  readonly sortChange = output<SortField>();

  protected readonly columns = COLUMNS;
  protected readonly formatCurrency = formatCurrency;
  protected readonly formatDate = formatDate;

  protected ariaSort(field: SortField): 'ascending' | 'descending' | 'none' {
    if (field !== this.sort()) return 'none';
    return this.order() === 'asc' ? 'ascending' : 'descending';
  }
}
