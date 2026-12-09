import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { ApiClientError } from '@northstar/api-client';

import { DomainError } from '../../domain/errors';
import type { CustomerInput } from '../../domain/entities';
import { CreateCustomerUseCase } from '../../domain/usecases/create-customer.usecase';
import { CustomerForm } from './CustomerForm';

const EMPTY = {
  company: '',
  contactName: '',
  email: '',
  country: '',
  status: 'trial' as const,
  mrr: 0,
};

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
  selector: 'app-customer-create-page',
  imports: [RouterLink, CustomerForm],
  template: `
    <div class="mx-auto max-w-md space-y-6">
      <div>
        <a routerLink="/customers" class="text-sm text-text-muted hover:text-primary">
          ← Back to customers
        </a>
        <h1 class="mt-2 text-2xl font-semibold tracking-tight">New customer</h1>
      </div>

      <div class="rounded-lg border border-border bg-surface p-6 shadow-sm">
        <app-customer-form
          [defaultValues]="empty"
          submitLabel="Create customer"
          [serverError]="serverError()"
          [pending]="pending()"
          (formSubmit)="onSubmit($event)"
        />
      </div>
    </div>
  `,
})
export class CustomerCreatePage {
  private readonly create = inject(CreateCustomerUseCase);
  private readonly router = inject(Router);

  protected readonly empty = EMPTY;
  protected readonly serverError = signal<string | null>(null);
  protected readonly pending = signal(false);

  protected async onSubmit(values: CustomerInput): Promise<void> {
    this.pending.set(true);
    this.serverError.set(null);
    try {
      const created = await this.create.execute(values);
      await this.router.navigate(['/customers', created.id]);
    } catch (error) {
      this.serverError.set(toMessage(error));
    } finally {
      this.pending.set(false);
    }
  }
}
