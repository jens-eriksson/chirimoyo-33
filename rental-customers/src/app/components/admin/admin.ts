import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth';
import { User } from '../../models/models';
import { AdminBookings } from './admin-bookings/admin-bookings';
import { AdminUsers } from './admin-users/admin-users';
import { AdminImages } from './admin-images/admin-images';
import { AdminFeatures } from './admin-features/admin-features';
import { AdminDescription } from './admin-description/admin-description';
import { AdminPricing } from './admin-pricing/admin-pricing';

@Component({
  selector: 'app-admin',
  imports: [
    CommonModule,
    MatIconModule,
    AdminBookings, 
    AdminUsers, 
    AdminImages, 
    AdminFeatures, 
    AdminDescription, 
    AdminPricing
  ],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class Admin implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);

  activeTab: 'bookings' | 'users' | 'images' | 'features' | 'description' | 'pricing' = 'images';
  showMobileMenu = false;
  currentUser: User | null = null;
  isDarkMode = false;
  
  contentTabs = [
    { id: 'images' as const, label: 'Bilder', icon: 'photo_library' },
    { id: 'description' as const, label: 'Beskrivning', icon: 'description' },
    { id: 'features' as const, label: 'Egenskaper', icon: 'tune' },
    { id: 'pricing' as const, label: 'Prislista', icon: 'payments' },
  ];

  managementTabs = [
    { id: 'bookings' as const, label: 'Bokningar', icon: 'calendar_month' },
    { id: 'users' as const, label: 'Användare', icon: 'group' },
  ];

  tabs = [...this.contentTabs, ...this.managementTabs];
  
  getActiveTabLabel(): string {
    return this.tabs.find(tab => tab.id === this.activeTab)?.label || '';
  }
  
  selectTab(tabId: typeof this.activeTab) {
    this.activeTab = tabId;
    this.showMobileMenu = false;
    localStorage.setItem('admin-last-tab', tabId);
  }

  async ngOnInit() {
    // Restore last selected tab from localStorage before checking auth
    const savedTab = localStorage.getItem('admin-last-tab') as typeof this.activeTab;
    if (savedTab && this.tabs.some(tab => tab.id === savedTab)) {
      this.activeTab = savedTab;
    } else {
      this.activeTab = 'images'; // Default to Bilder
    }
    
    // Track current user
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user && user.theme) {
        this.isDarkMode = user.theme === 'dark';
      } else {
        const savedTheme = localStorage.getItem('theme');
        this.isDarkMode = savedTheme === 'dark';
      }
      this.applyTheme();

      if (!user) {
        this.router.navigate(['/login']);
        return;
      }

      if (user.role !== 'admin') {
        this.router.navigate(['/']);
        return;
      }
    });
  }

  async toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    const theme = this.isDarkMode ? 'dark' : 'light';
    localStorage.setItem('theme', theme);
    if (this.currentUser) {
      try {
        await this.authService.updateUserTheme(this.currentUser.uid, theme);
      } catch (error) {
        console.error('Error updating theme preference:', error);
      }
    }
  }

  private applyTheme() {
    document.documentElement.setAttribute('data-theme', this.isDarkMode ? 'dark' : 'light');
  }

  async logout() {
    this.router.navigate(['/login']);
    await this.authService.signOut();
  }
}
