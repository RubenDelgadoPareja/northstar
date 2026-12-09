import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <main class="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <p class="text-6xl font-bold tracking-tight text-primary">404</p>
      <h1 class="text-xl font-semibold">Page not found</h1>
      <p class="text-sm text-text-muted">The route you asked for does not exist.</p>
      <a
        routerLink="/"
        class="mt-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover"
      >
        Back to the dashboard
      </a>
    </main>
  `,
})
export class NotFoundPage {}
