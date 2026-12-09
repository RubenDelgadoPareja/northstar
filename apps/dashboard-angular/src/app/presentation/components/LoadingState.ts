import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  template: `
    <div role="status" aria-live="polite" class="p-8 text-center text-text-muted">
      <span
        class="inline-block h-8 w-8 animate-pulse rounded-full bg-primary/20 align-middle"
      ></span>
      <p class="mt-3 text-sm">{{ label() }}</p>
    </div>
  `,
})
export class LoadingState {
  readonly label = input<string>('Loading…');
}
