import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  template: `
    <div role="alert" class="p-8 text-center">
      <p class="font-medium text-danger">{{ title() }}</p>
      @if (message(); as message) {
        <p class="mt-1 text-sm text-text-muted">{{ message }}</p>
      }
      <button
        type="button"
        (click)="retry.emit()"
        class="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover"
      >
        Try again
      </button>
    </div>
  `,
})
export class ErrorState {
  readonly title = input<string>('Something went wrong');
  readonly message = input<string | undefined>(undefined);
  readonly retry = output<void>();
}
