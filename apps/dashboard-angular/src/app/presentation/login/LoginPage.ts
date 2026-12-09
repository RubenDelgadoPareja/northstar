import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { ApiClientError, loginRequestSchema } from '@northstar/api-client';

import { LoginUseCase } from '../../domain/usecases/login.usecase';
import { setToken } from '../auth/token-store';

/** Demo credentials are public by design — this API is a showcase. */
const DEMO = { email: 'demo@northstar.dev', password: 'northstar-demo' };

@Component({
  selector: 'app-login-page',
  template: `
    <main class="flex min-h-screen items-center justify-center bg-bg p-6">
      <div class="w-full max-w-sm rounded-lg border border-border bg-surface p-8 shadow-md">
        <div class="mb-6 flex items-center justify-center gap-2">
          <svg aria-hidden="true" viewBox="0 0 32 32" class="h-7 w-7">
            <rect width="32" height="32" rx="8" class="fill-primary" />
            <path
              d="M10 23V9l12 14V9"
              stroke="var(--ns-on-primary)"
              stroke-width="3"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <h1 class="text-xl font-semibold">Northstar</h1>
        </div>

        <form (submit)="submit($event)">
          <div class="space-y-4">
            <div>
              <label for="email" class="block text-sm font-medium">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autocomplete="email"
                required
                [value]="email()"
                (input)="email.set(inputValue($event))"
                class="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label for="password" class="block text-sm font-medium">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autocomplete="current-password"
                required
                [value]="password()"
                (input)="password.set(inputValue($event))"
                class="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
              />
            </div>
          </div>

          @if (error(); as message) {
            <p role="alert" class="mt-4 text-sm text-danger">{{ message }}</p>
          }

          <button
            type="submit"
            [disabled]="pending()"
            class="mt-6 w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {{ pending() ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>

        <p class="mt-4 text-center text-xs text-text-muted">
          Demo credentials are pre-filled. See the API README.
        </p>
      </div>
    </main>
  `,
})
export class LoginPage {
  private readonly login = inject(LoginUseCase);
  private readonly router = inject(Router);

  protected readonly email = signal(DEMO.email);
  protected readonly password = signal(DEMO.password);
  protected readonly error = signal<string | null>(null);
  protected readonly pending = signal(false);

  protected inputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    this.error.set(null);

    // Format validation against the shared contract, before any I/O.
    const parsed = loginRequestSchema.safeParse({
      email: this.email(),
      password: this.password(),
    });
    if (!parsed.success) {
      this.error.set('Enter a valid email and a password of at least 8 characters.');
      return;
    }

    this.pending.set(true);
    try {
      const session = await this.login.execute(parsed.data);
      setToken(session.token);
      await this.router.navigate(['/'], { replaceUrl: true });
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        this.error.set('Invalid email or password.');
      } else {
        this.error.set('The API is unreachable. Is it running?');
      }
    } finally {
      this.pending.set(false);
    }
  }
}
