import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { provideNativeDateAdapter } from '@angular/material/core';
import { AuthService } from '../../services/auth';
import { BookingService } from '../../services/booking';
import { PricingService, PriceRule } from '../../services/pricing';
import { Booking } from '../../models/models';

@Component({
  selector: 'app-booking',
  imports: [CommonModule, FormsModule, MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule],
  providers: [provideNativeDateAdapter()],
  templateUrl: './booking.html',
  styleUrl: './booking.scss'
})
export class BookingComponent implements OnInit {
  authService = inject(AuthService);
  bookingService = inject(BookingService);
  pricingService = inject(PricingService);
  router = inject(Router);

  priceRules: PriceRule[] = [];
  bookings: Booking[] = [];
  availableDates: Set<string> = new Set();
  bookedDates: Set<string> = new Set();

  bookingData: {
    checkInDate: Date | null;
    checkOutDate: Date | null;
    message: string;
  } = {
    checkInDate: null,
    checkOutDate: null,
    message: ''
  };

  loading = false;
  error = '';
  success = false;
  minDate = new Date();

  currentMonth: Date = new Date();
  calendarDays: Array<{
    date: Date;
    isCurrentMonth: boolean;
    isAvailable: boolean;
    isBooked: boolean;
    isSelected: boolean;
    isInRange: boolean;
    isPast: boolean;
    isToday: boolean;
    isInvalidForSelection: boolean;
    dailyRate: number | null;
  }> = [];

  ngOnInit() {
    this.pricingService.getPriceRules().subscribe({
      next: (rules) => {
        this.priceRules = rules;
        this.calculateAvailability();
      },
      error: (err) => {
        console.error('Error loading price rules:', err);
      }
    });

    this.bookingService.getBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.calculateAvailability();
      },
      error: (err) => {
        console.error('Error loading bookings:', err);
      }
    });
  }

  calculateAvailability() {
    if (this.priceRules.length === 0) return;

    this.availableDates.clear();
    this.bookedDates.clear();

    // Add all dates from pricing rules
    this.priceRules.forEach(rule => {
      const start = new Date(rule.startDate);
      const end = new Date(rule.endDate);
      
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        // Only add future dates
        if (d >= this.minDate) {
          this.availableDates.add(this.formatDate(new Date(d)));
        }
      }
    });

    // Remove booked dates
    this.bookings.forEach(booking => {
      const start = new Date(booking.checkInDate);
      const end = new Date(booking.checkOutDate);
      
      for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
        const dateStr = this.formatDate(new Date(d));
        this.availableDates.delete(dateStr);
        this.bookedDates.add(dateStr);
      }
    });

    // Set current month to first month with available dates
    if (this.availableDates.size > 0) {
      const firstAvailableDate = Array.from(this.availableDates)
        .map(dateStr => new Date(dateStr))
        .sort((a, b) => a.getTime() - b.getTime())[0];
      this.currentMonth = new Date(firstAvailableDate.getFullYear(), firstAvailableDate.getMonth(), 1);
    }

    this.generateCalendar();
  }

  generateCalendar() {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    // Adjust to start week on Monday (0=Monday, 6=Sunday)
    const dayOfWeek = (firstDay.getDay() + 6) % 7;
    startDate.setDate(startDate.getDate() - dayOfWeek);
    
    const days: typeof this.calendarDays = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      const dateStr = this.formatDate(date);
      
      const isCheckIn = this.bookingData.checkInDate && this.formatDate(this.bookingData.checkInDate) === dateStr;
      const isCheckOut = this.bookingData.checkOutDate && this.formatDate(this.bookingData.checkOutDate) === dateStr;
      const isInRange = this.bookingData.checkInDate && this.bookingData.checkOutDate &&
        date > this.bookingData.checkInDate && date < this.bookingData.checkOutDate;
      const isPast = date < today;
      
      // If check-in is selected but not check-out, mark dates as invalid if there's a booking between check-in and this date
      const isInvalidForSelection = this.bookingData.checkInDate && !this.bookingData.checkOutDate && 
        date > this.bookingData.checkInDate && this.hasBookingBetween(this.bookingData.checkInDate, date);
      
      days.push({
        date,
        isCurrentMonth: date.getMonth() === month,
        isAvailable: this.availableDates.has(dateStr),
        isBooked: this.bookedDates.has(dateStr),
        isSelected: !!(isCheckIn || isCheckOut),
        isInRange: !!isInRange,
        isPast,
        isToday: this.formatDate(date) === this.formatDate(today),
        isInvalidForSelection: !!isInvalidForSelection,
        dailyRate: this.getDailyRate(date)
      });
    }
    
    this.calendarDays = days;
  }

  previousMonth() {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
    this.generateCalendar();
  }

  nextMonth() {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
    this.generateCalendar();
  }

  selectDate(day: typeof this.calendarDays[0]) {
    if (!day.isAvailable || !day.isCurrentMonth || day.isPast || day.isInvalidForSelection) return;
    
    if (!this.bookingData.checkInDate || (this.bookingData.checkInDate && this.bookingData.checkOutDate)) {
      // Select check-in
      this.bookingData.checkInDate = day.date;
      this.bookingData.checkOutDate = null;
    } else if (day.date > this.bookingData.checkInDate) {
      // Validate that there are no bookings between check-in and check-out
      if (!this.hasBookingBetween(this.bookingData.checkInDate, day.date)) {
        // Select check-out
        this.bookingData.checkOutDate = day.date;
      }
    } else {
      // Reset and select new check-in
      this.bookingData.checkInDate = day.date;
      this.bookingData.checkOutDate = null;
    }
    
    this.generateCalendar();
  }

  getMonthName(): string {
    return this.currentMonth.toLocaleDateString('sv-SE', { month: 'long', year: 'numeric' });
  }

  getDailyRate(date: Date): number | null {
    const dateStr = this.formatDate(date);
    const rule = this.priceRules.find(rule => {
      const start = new Date(rule.startDate);
      const end = new Date(rule.endDate);
      return date >= start && date <= end;
    });
    return rule ? rule.dailyRate : null;
  }

  hasBookingBetween(startDate: Date, endDate: Date): boolean {
    const currentDate = new Date(startDate);
    currentDate.setDate(currentDate.getDate() + 1); // Start from day after check-in
    
    while (currentDate < endDate) {
      const dateStr = this.formatDate(currentDate);
      if (this.bookedDates.has(dateStr)) {
        return true;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return false;
  }

  getTotalPrice(): number {
    if (!this.bookingData.checkInDate || !this.bookingData.checkOutDate) {
      return 0;
    }
    
    let total = 0;
    const currentDate = new Date(this.bookingData.checkInDate);
    const endDate = new Date(this.bookingData.checkOutDate);
    
    // Calculate total for each night (excluding check-out day)
    while (currentDate < endDate) {
      const rate = this.getDailyRate(currentDate);
      if (rate) {
        total += rate;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return total;
  }

  getNumberOfNights(): number {
    if (!this.bookingData.checkInDate || !this.bookingData.checkOutDate) {
      return 0;
    }
    
    const timeDiff = this.bookingData.checkOutDate.getTime() - this.bookingData.checkInDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  dateFilter = (date: Date | null): boolean => {
    if (!date) return false;
    const dateStr = this.formatDate(date);
    return this.availableDates.has(dateStr);
  }

  proceedToCheckout() {
    // Submit the booking and navigate to my-page
    this.submitBooking();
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

      const checkIn = this.bookingData.checkInDate;
      const checkOut = this.bookingData.checkOutDate;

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
      
      // Navigate to my-page after showing success message
      setTimeout(() => {
        this.router.navigate(['/my-page']);
      }, 1500);

    } catch (err) {
      this.error = 'Misslyckades med att skapa bokning. Försök igen.';
      console.error(err);
    } finally {
      this.loading = false;
    }
  }
}
