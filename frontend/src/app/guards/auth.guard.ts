import { Injectable, inject } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  private authService = inject(AuthService);
  private router = inject(Router);


  canActivate(): Observable<boolean | UrlTree> {
    return this.authService.isLoggedIn().pipe(
      take(1),
      map((isLoggedIn) => {
        if (isLoggedIn) {
          return true;
        } else {
          return this.router.createUrlTree(['/auth/login']);
        }
      }),
    );
  }
}

@Injectable({
  providedIn: 'root',
})
export class PublicGuard implements CanActivate {
  private authService = inject(AuthService);
  private router = inject(Router);


  canActivate(): Observable<boolean | UrlTree> {
    return this.authService.isLoggedIn().pipe(
      take(1),
      map((isLoggedIn) => {
        if (!isLoggedIn) {
          return true;
        } else {
          return this.router.createUrlTree(['/home']);
        }
      }),
    );
  }
}

import { OnboardingStateService } from '../services/onboarding-state.service';

@Injectable({
  providedIn: 'root',
})
export class OnboardingGuard implements CanActivate {
  private onboardingService = inject(OnboardingStateService);
  private router = inject(Router);

  canActivate(): boolean | UrlTree {
    const p1 = this.onboardingService.state.phase1;
    // Solo se permite entrar a las fases de onboarding si se pasó por el registro público de /auth/signup
    if (p1.email && p1.password && p1.userType) {
      return true;
    }
    return this.router.createUrlTree(['/auth/signup']);
  }
}

