import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-login',
  imports: [CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);
  
  loading = true; // Start with loading true
  error = '';
  showContactInfo = false;
  private checkingAuth = false;

  async ngOnInit() {
    console.log('Login ngOnInit called');
    
    // Check for redirect result immediately (for mobile flow)
    try {
      const result = await this.authService.handleRedirectResult();
      if (result) {
        console.log('User authenticated from redirect, redirecting to home');
        await this.router.navigate(['/']);
        return;
      }
    } catch (err: any) {
      console.error('Error handling redirect:', err);
      if (err.message === 'NOT_REGISTERED') {
        this.showContactInfo = true;
        this.error = 'Du måste registreras av en administratör innan du kan logga in.';
      }
    }

    // Subscribe to auth state changes
    this.authService.currentUser$.subscribe(async user => {
      console.log('Auth state changed, user:', user);
      
      if (this.checkingAuth) return;
      this.checkingAuth = true;
      
      if (user) {
        console.log('User authenticated, redirecting to home');
        await this.router.navigate(['/']);
      } else {
        this.loading = false;
      }
      
      this.checkingAuth = false;
    });
  }

  async signInWithGoogle() {
    this.loading = true;
    this.error = '';
    this.showContactInfo = false;

    try {
      const user = await this.authService.signInWithGoogle();
      if (user) {
        console.log('User authenticated (popup), redirecting to home');
        await this.router.navigate(['/']);
      }
      // If no user returned, it means we are redirecting (mobile)
    } catch (err: any) {
      if (err.message === 'NOT_REGISTERED') {
        this.showContactInfo = true;
        this.error = 'Du måste registreras av en administratör innan du kan logga in.';
      } else {
        this.error = err.message || 'Misslyckades med att logga in med Google';
      }
      console.error(err);
      this.loading = false;
    }
  }
}
