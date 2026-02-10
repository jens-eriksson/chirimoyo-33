import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth';
import { BookingService } from '../../services/booking';
import { Booking } from '../../models/models';

@Component({
  selector: 'app-my-page',
  imports: [CommonModule, MatIconModule],
  templateUrl: './my-page.html',
  styleUrl: './my-page.scss'
})
export class MyPage implements OnInit {
  authService = inject(AuthService);
  bookingService = inject(BookingService);
  router = inject(Router);
  currentUser$ = this.authService.currentUser$;
  userBookings: Booking[] = [];
  loadingBookings = true;

  async ngOnInit() {
    // Redirect to login if not authenticated
    this.authService.currentUser$.subscribe(user => {
      if (!user) {
        this.router.navigate(['/login']);
      } else {
        this.loadUserBookings(user.uid);
      }
    });
  }

  loadUserBookings(userId: string) {
    this.loadingBookings = true;
    this.bookingService.getUserBookings(userId).subscribe({
      next: (bookings) => {
        this.userBookings = bookings;
        this.loadingBookings = false;
      },
      error: (err) => {
        console.error('Error loading bookings:', err);
        this.loadingBookings = false;
      }
    });
  }

  getBookingStatus(booking: Booking): string {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkIn = new Date(booking.checkInDate);
    const checkOut = new Date(booking.checkOutDate);
    
    if (checkOut < today) {
      return 'completed';
    } else if (checkIn <= today && checkOut >= today) {
      return 'active';
    } else {
      return 'upcoming';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'completed': return 'Avslutad';
      case 'active': return 'Pågående';
      case 'upcoming': return 'Kommande';
      default: return 'Okänd';
    }
  }
}
