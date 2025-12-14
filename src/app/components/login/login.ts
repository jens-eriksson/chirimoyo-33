import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  authService = inject(AuthService);
  router = inject(Router);
  
  loading = false;
  error = '';
  showContactInfo = false;

  async signInWithGoogle() {
    this.loading = true;
    this.error = '';
    this.showContactInfo = false;

    try {
      await this.authService.signInWithGoogle();
      this.router.navigate(['/']);
    } catch (err: any) {
      if (err.message === 'NOT_REGISTERED') {
        this.showContactInfo = true;
        this.error = 'Du måste registreras av en administratör innan du kan logga in.';
      } else {
        this.error = err.message || 'Misslyckades med att logga in med Google';
      }
      console.error(err);
    } finally {
      this.loading = false;
    }
  }
}
