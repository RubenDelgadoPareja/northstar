import { Component, computed, inject, resource, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ApiClientError } from '@northstar/api-client';

import { DomainError } from '../../domain/errors';
import type { CustomerInput } from '../../domain/entities';
import { GetCustomerUseCase } from '../../domain/usecases/get-customer.usecase';
import { UpdateCustomerUseCase } from '../../domain/usecases/update-customer.usecase';
import { CustomerForm, type CustomerFormValues } from './CustomerForm';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';

function toMessage(error: unknown): string {
  if (error instanceof DomainError) {
    return error.message;
  }
  if (error instanceof ApiClientError) {
    return `The API rejected the change (${error.code}).`;
  }
  return 'Could not save the customer. Is the API running?';
}

@Component({
  selector: 'app-customer-edit-page',
  imports: [RouterLink, CustomerForm, ErrorState, LoadingState],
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
      <div class="mx-auto max-w-md space-y-6">
        <div>
          <a routerLink="/customers" class="text-sm text-text-muted hover:text-primary">
            ← Back to customers
          </a>
          <h1 class="mt-2 text-2xl font-semibold tracking-tight">Edit customer</h1>
        </div>

        <div class="rounded-lg border border-border bg-surface p-6 shadow-sm">
          <app-customer-form
            [defaultValues]="formValues()"
            submitLabel="Save changes"
            [serverError]="serverError()"
            [pending]="pending()"
            (formSubmit)="onSubmit($event)"
          />
        </div>
      </div>
    }
  `,
})
export class CustomerEditPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly getCustomer = inject(GetCustomerUseCase);
  private readonly update = inject(UpdateCustomerUseCase);

  private readonly id = this.route.snapshot.paramMap.get('id') ?? '';

  protected readonly customer = resource({ loader: () => this.getCustomer.execute(this.id) });
  protected readonly serverError = signal<string | null>(null);
  protected readonly pending = signal(false);

  protected readonly formValues = computed<CustomerFormValues>(() => {
    const data = this.customer.value();
    if (!data) {
      return { company: '', contactName: '', email: '', country: '', status: 'trial', mrr: 0 };
    }
    const { id: _omit, createdAt: _omitToo, ...rest } = data;
    return rest;
  });

  protected async onSubmit(values: CustomerInput): Promise<void> {
    this.pending.set(true);
    this.serverError.set(null);
    try {
      const updated = await this.update.execute(this.id, values);
      await this.router.navigate(['/customers', updated.id]);
    } catch (error) {
      this.serverError.set(toMessage(error));
    } finally {
      this.pending.set(false);
    }
  }
}
