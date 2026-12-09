import { Component, inject } from '@angular/core';

import { ThemeStore } from '../theme-store';

@Component({
  selector: 'app-theme-toggle',
  template: `
    <button
      type="button"
      (click)="store.toggle()"
      [attr.aria-label]="
        store.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      "
      class="rounded-md border border-border p-2 text-text-muted hover:bg-surface-muted"
    >
      @if (store.theme() === 'dark') {
        <svg aria-hidden="true" viewBox="0 0 24 24" class="h-4 w-4 fill-current">
          <path
            d="M12 4V1m0 22v-3M4 12H1m22 0h-3m-4.95-7.05-2.12-2.12M6.34 17.66l-2.12 2.12m12.73 0-2.12-2.12M6.34 6.34 4.22 4.22M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
          />
        </svg>
      } @else {
        <svg aria-hidden="true" viewBox="0 0 24 24" class="h-4 w-4 fill-current">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
        </svg>
      }
    </button>
  `,
})
export class ThemeToggle {
  protected readonly store = inject(ThemeStore);
}
