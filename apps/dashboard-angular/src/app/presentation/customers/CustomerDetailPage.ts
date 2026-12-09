import { Component, type ElementRef, inject, resource, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ActiveCustomerDeletionRequiresConfirmationError } from '../../domain/errors';
import { DeleteCustomerUseCase } from '../../domain/usecases/delete-customer.usecase';
import { GetCustomerUseCase } from '../../domain/usecases/get-customer.usecase';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { StatusBadge } from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../lib/format';

@Component({
  selector: 'app-customer-detail-page',
  imports: [RouterLink, ErrorState, LoadingState, StatusBadge],
  template: `
    @if (customer.isLoading()) {
      <app-loading-state label="Loading customer…" />
    } @else if (customer.error() || !customer.value()) {
      <div class="mx-auto max-w-md">
        <app-error-state
          title="Customer not found"
          message="It may have been deleted in another tab."
          (retry)="customer.reload()"
        />
        <p class="text-center">
          <a routerLink="/customers" class="text-sm text-primary hover:underline">
            Back to customers
          </a>
        </p>
      </div>
    } @else if (customer.value(); as data) {
      <div class="mx-auto max-w-2xl space-y-6">
        <div class="flex items-start justify-between gap-4">
          <div>
            <a routerLink="/customers" class="text-sm text-text-muted hover:text-primary">
              ← Back to customers
            </a>
            <h1 class="mt-2 text-2xl font-semibold tracking-tight">{{ data.company }}</h1>
            <p class="mt-1 text-sm text-text-muted">{{ data.contactName }}</p>
          </div>
          <app-status-badge [status]="data.status" />
        </div>

        <dl class="grid grid-cols-2 gap-4 rounded-lg border border-border bg-surface p-6 shadow-sm">
          <div>
            <dt class="text-sm text-text-muted">Email</dt>
            <dd class="mt-0.5">{{ data.email }}</dd>
          </div>
          <div>
            <dt class="text-sm text-text-muted">Country</dt>
            <dd class="mt-0.5">{{ data.country }}</dd>
          </div>
          <div>
            <dt class="text-sm text-text-muted">MRR</dt>
            <dd class="mt-0.5 tabular-nums">{{ formatCurrency(data.mrr) }}</dd>
          </div>
          <div>
            <dt class="text-sm text-text-muted">Customer since</dt>
            <dd class="mt-0.5">{{ formatDate(data.createdAt) }}</dd>
          </div>
        </dl>

        <div class="flex gap-3">
          <a
            [routerLink]="['/customers', data.id, 'edit']"
            class="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"
          >
            Edit
          </a>
          <button
            type="button"
            (click)="requestDelete()"
            [disabled]="deleting()"
            class="rounded-md border border-danger px-4 py-2 text-sm font-semibold text-danger hover:bg-danger/10 disabled:opacity-60"
          >
            Delete
          </button>
        </div>

        <dialog
          #dialog
          aria-labelledby="delete-title"
          class="rounded-lg border border-border bg-surface p-6 shadow-md backdrop:bg-black/40"
        >
          <h2 id="delete-title" class="font-semibold">Delete {{ data.company }}?</h2>
          <p class="mt-2 text-sm text-text-muted">
            This customer is active and generates revenue. Deleting removes it from the shared API —
            every dashboard will see it.
          </p>
          <div class="mt-6 flex justify-end gap-3">
            <button
              type="button"
              (click)="cancelDelete()"
              class="rounded-md border border-border px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="button"
              (click)="confirmDelete()"
              [disabled]="deleting()"
              class="rounded-md bg-danger px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {{ deleting() ? 'Deleting…' : 'Yes, delete' }}
            </button>
          </div>
        </dialog>
      </div>
    }
  `,
})
export class CustomerDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly getCustomer = inject(GetCustomerUseCase);
  private readonly deleteCustomer = inject(DeleteCustomerUseCase);

  private readonly id = this.route.snapshot.paramMap.get('id') ?? '';

  protected readonly customer = resource({ loader: () => this.getCustomer.execute(this.id) });
  protected readonly deleting = signal(false);
  protected readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly formatCurrency = formatCurrency;
  protected readonly formatDate = formatDate;

  /**
   * The domain decides whether confirmation is needed; the view just obeys —
   * same rule, same flow as the React app.
   */
  protected async requestDelete(): Promise<void> {
    try {
      await this.deleteCustomer.execute(this.id, false);
      await this.router.navigate(['/customers']);
    } catch (error) {
      if (error instanceof ActiveCustomerDeletionRequiresConfirmationError) {
        this.dialog().nativeElement.showModal();
        return;
      }
      throw error;
    }
  }

  protected cancelDelete(): void {
    this.dialog().nativeElement.close();
  }

  protected async confirmDelete(): Promise<void> {
    this.deleting.set(true);
    try {
      await this.deleteCustomer.execute(this.id, true);
      await this.router.navigate(['/customers']);
    } finally {
      this.deleting.set(false);
    }
  }
}
