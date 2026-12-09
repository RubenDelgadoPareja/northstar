import type { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';

import { isAuthenticated } from './token-store';

/** Blocks the app shell for unauthenticated visitors. */
export const authGuard: CanActivateFn = () => {
  if (isAuthenticated()) {
    return true;
  }
  return inject(Router).createUrlTree(['/login']);
};

/** Keeps authenticated users out of the login screen. */
export const guestGuard: CanActivateFn = () => {
  if (!isAuthenticated()) {
    return true;
  }
  return inject(Router).createUrlTree(['/']);
};
