import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import type { CustomerStatus } from '../../domain/entities';

import { CustomerTable } from './CustomerTable';
import { CustomersViewModel } from './CustomersViewModel';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';

@Component({
  selector: 'app-customers-page',
  imports: [RouterLink, CustomerTable, ErrorState, LoadingState],
  providers: [CustomersViewModel],
  template: `
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight">Customers</h1>
          <p class="mt-1 text-sm text-text-muted">{{ vm.customers.value()?.total ?? '…' }} total</p>
        </div>
        <a
          routerLink="/customers/new"
          class="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"
        >
          New customer
        </a>
      </div>

      <form role="search" class="flex flex-wrap items-end gap-3" (submit)="$event.preventDefault()">
        <div class="grow">
          <label for="customer-search" class="block text-sm font-medium">Search</label>
          <input
            id="customer-search"
            type="search"
            [value]="vm.search()"
            (input)="vm.handleSearchChange(inputValue($event))"
            placeholder="Company or contact name"
            class="mt-1 w-full max-w-xs rounded-md border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label for="customer-status" class="block text-sm font-medium">Status</label>
          <select
            id="customer-status"
            [value]="vm.status()"
            (change)="vm.handleStatusChange(selectValue($event))"
            class="mt-1 rounded-md border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="churned">Churned</option>
          </select>
        </div>
      </form>

      <div class="overflow-x-auto rounded-lg border border-border bg-surface shadow-sm">
        @if (vm.customers.isLoading()) {
          <app-loading-state label="Loading customers…" />
        } @else if (vm.customers.error()) {
          <app-error-state
            message="Could not load customers from the API."
            (retry)="vm.customers.reload()"
          />
        } @else if (vm.customers.value(); as page) {
          @if (page.data.length === 0) {
            <div class="p-8 text-center">
              <p class="font-medium">No customers match your filters</p>
              <p class="mt-1 text-sm text-text-muted">Try a different search or status.</p>
            </div>
          } @else {
            <app-customer-table
              [page]="page"
              [sort]="vm.sort()"
              [order]="vm.order()"
              (sortChange)="vm.handleSortChange($event)"
            />
          }
        }
      </div>

      @if (vm.customers.value(); as page) {
        @if (page.total > 0) {
          <nav aria-label="Pagination" class="flex items-center justify-between">
            <p class="text-sm text-text-muted">Page {{ page.page }} of {{ vm.totalPages() }}</p>
            <div class="flex gap-2">
              <button
                type="button"
                [disabled]="page.page <= 1"
                (click)="vm.pageNumber.set(vm.pageNumber() - 1)"
                class="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                [disabled]="page.page >= vm.totalPages()"
                (click)="vm.pageNumber.set(vm.pageNumber() + 1)"
                class="rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </nav>
        }
      }
    </div>
  `,
})
export class CustomersPage {
  protected readonly vm = inject(CustomersViewModel);

  protected inputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected selectValue(event: Event): CustomerStatus | '' {
    return (event.target as HTMLSelectElement).value as CustomerStatus | '';
  }
}
