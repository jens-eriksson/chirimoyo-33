import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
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
  
  tabs = [
    { id: 'images' as const, label: 'Bilder' },
    { id: 'description' as const, label: 'Beskrivning' },
    { id: 'features' as const, label: 'Egenskaper' },
    { id: 'pricing' as const, label: 'Priser' },
    { id: 'bookings' as const, label: 'Bokningar' },
    { id: 'users' as const, label: 'Användare' }
  ];
  
  getActiveTabLabel(): string {
    return this.tabs.find(tab => tab.id === this.activeTab)?.label || '';
  }
  
  selectTab(tabId: typeof this.activeTab) {
    this.activeTab = tabId;
    this.showMobileMenu = false;
  }

  async ngOnInit() {
    // Check if user is admin
    this.authService.currentUser$.subscribe(async user => {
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
}
