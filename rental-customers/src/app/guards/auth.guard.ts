import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth';
import { map, take } from 'rxjs/operators';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  console.log('AuthGuard checking user...');
  return authService.currentUser$.pipe(
    take(1),
    map(user => {
      console.log('AuthGuard user:', user);
      if (user) {
        return true;
      }
      
      // Redirect to login page
      console.log('AuthGuard redirecting to login');
      return router.createUrlTree(['/login']);
    })
  );
};
