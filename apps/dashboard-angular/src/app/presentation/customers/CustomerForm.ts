import { Component, type OnInit, input, output, signal } from '@angular/core';
import { FormField, email, form, min, required, submit } from '@angular/forms/signals';

import type { CustomerInput } from '../../domain/entities';

/** The form's resolved values (what a successful submit hands back). */
export interface CustomerFormValues {
  company: string;
  contactName: string;
  email: string;
  country: string;
  status: 'active' | 'churned' | 'trial';
  mrr: number;
}

/**
 * Customer form built with the v22-stable Signal Forms API: `form()` +
 * `[formField]`, native validators, typed model. Format validation lives
 * here; business rules (trial cannot carry revenue) live in the use cases.
 */
@Component({
  selector: 'app-customer-form',
  imports: [FormField],
  template: `
    <form (submit)="onSubmit($event)" novalidate class="space-y-4">
      <div>
        <label for="company" class="block text-sm font-medium">Company</label>
        <input
          id="company"
          type="text"
          [formField]="form.company"
          class="mt-1 w-full rounded-md border bg-surface px-3 py-2 text-sm"
          [class.border-danger]="showError('company')"
          [class.border-border]="!showError('company')"
          [attr.aria-invalid]="showError('company') || undefined"
          [attr.aria-describedby]="showError('company') ? 'company-error' : undefined"
        />
        @if (showError('company')) {
          <ul id="company-error" class="mt-1 text-sm text-danger">
            @for (error of form.company().errors(); track error.kind) {
              <li>{{ error.message }}</li>
            }
          </ul>
        }
      </div>

      <div>
        <label for="contactName" class="block text-sm font-medium">Contact name</label>
        <input
          id="contactName"
          type="text"
          [formField]="form.contactName"
          class="mt-1 w-full rounded-md border bg-surface px-3 py-2 text-sm"
          [class.border-danger]="showError('contactName')"
          [class.border-border]="!showError('contactName')"
          [attr.aria-invalid]="showError('contactName') || undefined"
          [attr.aria-describedby]="showError('contactName') ? 'contactName-error' : undefined"
        />
        @if (showError('contactName')) {
          <ul id="contactName-error" class="mt-1 text-sm text-danger">
            @for (error of form.contactName().errors(); track error.kind) {
              <li>{{ error.message }}</li>
            }
          </ul>
        }
      </div>

      <div>
        <label for="email" class="block text-sm font-medium">Email</label>
        <input
          id="email"
          type="email"
          [formField]="form.email"
          class="mt-1 w-full rounded-md border bg-surface px-3 py-2 text-sm"
          [class.border-danger]="showError('email')"
          [class.border-border]="!showError('email')"
          [attr.aria-invalid]="showError('email') || undefined"
          [attr.aria-describedby]="showError('email') ? 'email-error' : undefined"
        />
        @if (showError('email')) {
          <ul id="email-error" class="mt-1 text-sm text-danger">
            @for (error of form.email().errors(); track error.kind) {
              <li>{{ error.message }}</li>
            }
          </ul>
        }
      </div>

      <div>
        <label for="country" class="block text-sm font-medium">Country</label>
        <input
          id="country"
          type="text"
          [formField]="form.country"
          class="mt-1 w-full rounded-md border bg-surface px-3 py-2 text-sm"
          [class.border-danger]="showError('country')"
          [class.border-border]="!showError('country')"
          [attr.aria-invalid]="showError('country') || undefined"
          [attr.aria-describedby]="showError('country') ? 'country-error' : undefined"
        />
        @if (showError('country')) {
          <ul id="country-error" class="mt-1 text-sm text-danger">
            @for (error of form.country().errors(); track error.kind) {
              <li>{{ error.message }}</li>
            }
          </ul>
        }
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label for="status" class="block text-sm font-medium">Status</label>
          <select
            id="status"
            [formField]="form.status"
            class="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="trial">Trial</option>
            <option value="active">Active</option>
            <option value="churned">Churned</option>
          </select>
        </div>

        <div>
          <label for="mrr" class="block text-sm font-medium">MRR (USD)</label>
          <input
            id="mrr"
            type="number"
            step="1"
            [formField]="form.mrr"
            class="mt-1 w-full rounded-md border bg-surface px-3 py-2 text-sm tabular-nums"
            [class.border-danger]="showError('mrr')"
            [class.border-border]="!showError('mrr')"
            [attr.aria-invalid]="showError('mrr') || undefined"
            [attr.aria-describedby]="showError('mrr') ? 'mrr-error' : undefined"
          />
          @if (showError('mrr')) {
            <ul id="mrr-error" class="mt-1 text-sm text-danger">
              @for (error of form.mrr().errors(); track error.kind) {
                <li>{{ error.message }}</li>
              }
            </ul>
          }
        </div>
      </div>

      @if (serverError(); as message) {
        <p role="alert" class="text-sm text-danger">{{ message }}</p>
      }

      <button
        type="submit"
        [disabled]="pending()"
        class="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
      >
        {{ pending() ? 'Saving…' : submitLabel() }}
      </button>
    </form>
  `,
})
export class CustomerForm implements OnInit {
  readonly defaultValues = input.required<CustomerFormValues>();
  readonly submitLabel = input.required<string>();
  readonly serverError = input<string | null>(null);
  readonly pending = input(false);
  readonly formSubmit = output<CustomerInput>();

  /** Typed model the Signal Form binds to. */
  protected readonly model = signal<CustomerFormValues>({
    company: '',
    contactName: '',
    email: '',
    country: '',
    status: 'trial',
    mrr: 0,
  });

  protected readonly form = form(this.model, (path) => {
    required(path.company, { message: 'Company is required' });
    required(path.contactName, { message: 'Contact name is required' });
    required(path.email, { message: 'Email is required' });
    email(path.email, { message: 'Enter a valid email address' });
    required(path.country, { message: 'Country is required' });
    min(path.mrr, 0, { message: 'MRR cannot be negative' });
  });

  /** Errors surface after the user touches a field OR tries to submit. */
  protected attempted = signal(false);

  ngOnInit(): void {
    this.model.set(this.defaultValues());
  }

  protected showError(field: 'company' | 'contactName' | 'email' | 'country' | 'mrr'): boolean {
    const state = this.form[field]();
    return state.invalid() && (state.touched() || this.attempted());
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.attempted.set(true);

    submit(this.form, {
      action: async () => {
        const data = this.model();
        // Defensive: number inputs may hand back strings depending on browser.
        this.formSubmit.emit({ ...data, mrr: Number(data.mrr) });
      },
    });
  }
}
