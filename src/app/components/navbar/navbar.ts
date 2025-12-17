import { Component, inject, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth';
import { Observable } from 'rxjs';
import { User } from '../../models/models';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, MatIconModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);
  currentUser$: Observable<User | null> = this.authService.currentUser$;
  dropdownOpen = false;
  mobileMenuOpen = false;
  isDarkMode = false;
  currentUser: User | null = null;

  ngOnInit() {
    // Subscribe to current user to get theme preference
    this.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user && user.theme) {
        // Use user's saved theme preference
        this.isDarkMode = user.theme === 'dark';
      } else {
        // Fall back to localStorage or default to light theme
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
          this.isDarkMode = savedTheme === 'dark';
        } else {
          this.isDarkMode = false; // Default to light theme
        }
      }
      this.applyTheme();
    });
  }

  async toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    const theme = this.isDarkMode ? 'dark' : 'light';
    
    // Save to localStorage for non-authenticated users
    localStorage.setItem('theme', theme);
    
    // Save to user profile if authenticated
    if (this.currentUser) {
      try {
        await this.authService.updateUserTheme(this.currentUser.uid, theme);
      } catch (error) {
        console.error('Error updating theme preference:', error);
      }
    }
  }

  private applyTheme() {
    if (this.isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-profile')) {
      this.dropdownOpen = false;
    }
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeDropdown() {
    this.dropdownOpen = false;
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu() {
    this.mobileMenuOpen = false;
  }

  async logout() {
    this.dropdownOpen = false;
    this.router.navigate(['/login']);
    await this.authService.signOut();
  }
}
