import { computed, effect, inject, resource, signal } from '@angular/core';
import type { ResourceRef } from '@angular/core';

import type { CustomerStatus, CustomersQuery, Paginated, Customer } from '../../domain/entities';
import { ListCustomersUseCase } from '../../domain/usecases/list-customers.usecase';

const PAGE_SIZE = 20;

type SortField = NonNullable<CustomersQuery['sort']>;
type SortOrder = NonNullable<CustomersQuery['order']>;

/**
 * Customers list view model: signal-driven filter/sort/pagination state,
 * debounced search, and server state as a `resource()` — the Angular
 * counterpart of the React app's `useCustomersViewModel`.
 */
export class CustomersViewModel {
  private readonly listCustomers = inject(ListCustomersUseCase);

  readonly search = signal('');
  readonly status = signal<CustomerStatus | ''>('');
  readonly sort = signal<SortField>('mrr');
  readonly order = signal<SortOrder>('desc');
  readonly pageNumber = signal(1);

  private readonly debouncedSearch = signal('');

  constructor() {
    // Debounce the search box without leaving the signals world.
    effect((onCleanup) => {
      const value = this.search();
      const timer = setTimeout(() => this.debouncedSearch.set(value), 300);
      onCleanup(() => clearTimeout(timer));
    });
  }

  readonly query = computed<Partial<CustomersQuery>>(() => ({
    query: this.debouncedSearch() || undefined,
    status: this.status() || undefined,
    sort: this.sort(),
    order: this.order(),
    page: this.pageNumber(),
    pageSize: PAGE_SIZE,
  }));

  readonly customers: ResourceRef<Paginated<Customer> | undefined> = resource({
    // `params` (not request-signals in the loader) is what re-runs the
    // loader when filters change — verified against the v22 resource docs.
    params: () => this.query(),
    loader: ({ params }) => this.listCustomers.execute(params ?? {}),
  });

  readonly totalPages = computed(() => {
    const page = this.customers.value();
    return page ? Math.max(1, Math.ceil(page.total / PAGE_SIZE)) : 1;
  });

  handleSearchChange(value: string): void {
    this.search.set(value);
    this.pageNumber.set(1);
  }

  handleStatusChange(value: CustomerStatus | ''): void {
    this.status.set(value);
    this.pageNumber.set(1);
  }

  handleSortChange(field: SortField): void {
    if (field === this.sort()) {
      this.order.update((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sort.set(field);
      this.order.set('desc');
    }
    this.pageNumber.set(1);
  }
}
