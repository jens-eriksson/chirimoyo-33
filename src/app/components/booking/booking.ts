import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { BookingService } from '../../services/booking';
import { PricingService, PriceRule } from '../../services/pricing';
import { Booking } from '../../models/models';

@Component({
  selector: 'app-booking',
  imports: [CommonModule, FormsModule],
  templateUrl: './booking.html',
  styleUrl: './booking.scss'
})
export class BookingComponent implements OnInit {
  authService = inject(AuthService);
  bookingService = inject(BookingService);
  pricingService = inject(PricingService);
  router = inject(Router);

  priceRules: PriceRule[] = [];

  bookingData = {
    checkInDate: '',
    checkOutDate: '',
    message: ''
  };

  loading = false;
  error = '';
  success = false;
  minDate = new Date().toISOString().split('T')[0];

  ngOnInit() {
    this.pricingService.getPriceRules().subscribe({
      next: (rules) => {
        this.priceRules = rules;
      },
      error: (err) => {
        console.error('Error loading price rules:', err);
      }
    });
  }

  async submitBooking() {
    this.error = '';
    this.loading = true;

    try {
      const user = await new Promise<any>((resolve) => {
        this.authService.currentUser$.subscribe(user => resolve(user));
      });

      if (!user) {
        this.router.navigate(['/login']);
        return;
      }

      if (!this.bookingData.checkInDate || !this.bookingData.checkOutDate) {
        this.error = 'Välj incheckning- och utcheckningsdatum';
        this.loading = false;
        return;
      }

      const checkIn = new Date(this.bookingData.checkInDate);
      const checkOut = new Date(this.bookingData.checkOutDate);

      if (checkOut <= checkIn) {
        this.error = 'Utcheckningsdatum måste vara efter incheckningsdatum';
        this.loading = false;
        return;
      }

      // Calculate days and price
      const numberOfDays = this.pricingService.getNights(checkIn, checkOut);
      const totalPrice = this.pricingService.calculatePrice(checkIn, checkOut, this.priceRules);

      const booking: Omit<Booking, 'id' | 'createdAt'> = {
        userId: user.uid,
        userName: user.displayName || 'Guest',
        userEmail: user.email,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        numberOfDays: numberOfDays,
        totalPrice: totalPrice,
        payed: false,
        message: this.bookingData.message
      };

      await this.bookingService.createBooking(booking);
      this.success = true;
      
      // Reset form
      this.bookingData = {
        checkInDate: '',
        checkOutDate: '',
        message: ''
      };

      setTimeout(() => {
        this.success = false;
      }, 5000);

    } catch (err) {
      this.error = 'Misslyckades med att skapa bokning. Försök igen.';
      console.error(err);
    } finally {
      this.loading = false;
    }
  }
}
