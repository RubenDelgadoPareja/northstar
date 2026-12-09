import { Component, inject, resource } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { GetMeUseCase } from '../../domain/usecases/get-me.usecase';
import { clearToken } from '../auth/token-store';
import { ThemeToggle } from '../components/ThemeToggle';

@Component({
  selector: 'app-root-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ThemeToggle],
  template: `
    <div class="min-h-screen">
      <header class="border-b border-border bg-surface">
        <div class="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
          <a routerLink="/" class="flex items-center gap-2 font-semibold">
            <svg aria-hidden="true" viewBox="0 0 32 32" class="h-6 w-6">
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
            Northstar
          </a>

          <nav aria-label="Main" class="flex items-center gap-1">
            <a
              routerLink="/"
              routerLinkActive="bg-accent-100 text-accent-700"
              [routerLinkActiveOptions]="{ exact: true }"
              class="rounded-md px-3 py-1.5 text-sm font-medium text-text-muted hover:bg-surface-muted"
            >
              Overview
            </a>
            <a
              routerLink="/customers"
              routerLinkActive="bg-accent-100 text-accent-700"
              class="rounded-md px-3 py-1.5 text-sm font-medium text-text-muted hover:bg-surface-muted"
            >
              Customers
            </a>
          </nav>

          <div class="ml-auto flex items-center gap-3">
            <app-theme-toggle />
            <span class="hidden text-sm text-text-muted sm:inline" data-testid="current-user">
              {{ user.value()?.name ?? '…' }}
            </span>
            <button
              type="button"
              (click)="logout()"
              class="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-text-muted hover:bg-surface-muted"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-6 py-8">
        <router-outlet />
      </main>
    </div>
  `,
})
export class RootLayout {
  private readonly router = inject(Router);
  private readonly me = inject(GetMeUseCase);

  /** Server state as a signal-backed resource — the Angular idiom. */
  protected readonly user = resource({ loader: () => this.me.execute() });

  logout(): void {
    clearToken();
    void this.router.navigate(['/login']);
  }
}
