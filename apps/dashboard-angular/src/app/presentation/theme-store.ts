import { Injectable, signal } from '@angular/core';

import { applyTheme, getStoredTheme, type Theme } from './theme';

/** App-wide theme state as a signal: toggling in the shell restyles charts. */
@Injectable({ providedIn: 'root' })
export class ThemeStore {
  readonly theme = signal<Theme>(getStoredTheme());

  toggle(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    this.theme.set(next);
  }
}
