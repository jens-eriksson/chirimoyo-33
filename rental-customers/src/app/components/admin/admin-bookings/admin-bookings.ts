import { Component, OnInit, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Firestore, doc, updateDoc } from '@angular/fire/firestore';
import { BookingService } from '../../../services/booking';
import { PricingService, PriceRule } from '../../../services/pricing';
import { Booking } from '../../../models/models';
import { ConfirmModal } from '../../confirm-modal/confirm-modal';
import { AdminBookingForm } from './admin-booking-form/admin-booking-form';

@Component({
  selector: 'app-admin-bookings',
  imports: [CommonModule, ConfirmModal, MatIconModule, AdminBookingForm],
  templateUrl: './admin-bookings.html',
  styleUrl: './admin-bookings.scss'
})
export class AdminBookings implements OnInit {
  bookingService = inject(BookingService);
  pricingService = inject(PricingService);
  firestore = inject(Firestore);

  bookings: Booking[] = [];
  priceRules: PriceRule[] = [];
  loading = true;

  @ViewChild(AdminBookingForm) bookingFormComponent!: AdminBookingForm;

  // Booking creation
  showBookingForm = false;
  bookingError = '';
  bookingSuccess = '';

  // Modal management
  showDeleteBookingModal = false;
  bookingToDelete: string | null = null;

  ngOnInit() {
    this.loadBookings();
    this.loadPriceRules();
  }

  loadBookings() {
    this.loading = true;
    this.bookingService.getBookings().subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading bookings:', err);
        this.loading = false;
      }
    });
  }

  loadPriceRules() {
    this.pricingService.getPriceRules().subscribe({
      next: (rules) => {
        this.priceRules = rules;
      },
      error: (err) => {
        console.error('Error loading price rules:', err);
      }
    });
  }

  getTotalBookings(): number {
    return this.bookings.length;
  }

  getTotalRevenue(): number {
    return this.bookings.reduce((sum, b) => sum + b.totalPrice, 0);
  }

  async togglePayedStatus(bookingId: string, currentPayedStatus: boolean) {
    try {
      const bookingDoc = doc(this.firestore, `bookings/${bookingId}`);
      await updateDoc(bookingDoc, { payed: !currentPayedStatus });
    } catch (err) {
      console.error('Error updating payed status:', err);
    }
  }

  deleteBooking(bookingId: string) {
    this.bookingToDelete = bookingId;
    this.showDeleteBookingModal = true;
  }

  async onConfirmDeleteBooking() {
    if (!this.bookingToDelete) return;

    try {
      await this.bookingService.deleteBooking(this.bookingToDelete);
      this.showDeleteBookingModal = false;
      this.bookingToDelete = null;
    } catch (err) {
      console.error('Error deleting booking:', err);
      alert('Misslyckades med att radera bokningen');
    }
  }

  onCancelDeleteBooking() {
    this.showDeleteBookingModal = false;
    this.bookingToDelete = null;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('sv-SE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  toggleBookingForm() {
    this.showBookingForm = !this.showBookingForm;
    this.bookingError = '';
    this.bookingSuccess = '';
  }

  handleBookingFormClose() {
    this.showBookingForm = false;
    this.bookingError = '';
    this.bookingSuccess = '';
  }

  async handleBookingFormSave(bookingData: {
    userName: string;
    userEmail: string;
    checkInDate: Date;
    checkOutDate: Date;
    message?: string;
  }) {
    this.bookingError = '';
    this.bookingSuccess = '';

    // Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(bookingData.userEmail)) {
      this.bookingError = 'Vänligen ange en giltig e-postadress';
      return;
    }

    if (bookingData.checkInDate >= bookingData.checkOutDate) {
      this.bookingError = 'Utcheckningsdatum måste vara efter incheckningsdatum';
      return;
    }

    if (this.bookingFormComponent) {
      this.bookingFormComponent.setLoading(true);
    }

    try {
      // Calculate days and price
      const numberOfDays = this.pricingService.getNights(bookingData.checkInDate, bookingData.checkOutDate);
      const totalPrice = this.pricingService.calculatePrice(bookingData.checkInDate, bookingData.checkOutDate, this.priceRules);

      await this.bookingService.createBooking({
        userId: 'admin-created',
        userName: bookingData.userName,
        userEmail: bookingData.userEmail,
        checkInDate: bookingData.checkInDate,
        checkOutDate: bookingData.checkOutDate,
        numberOfDays: numberOfDays,
        totalPrice: totalPrice,
        payed: false,
        message: bookingData.message || undefined
      });

      this.bookingSuccess = 'Bokning skapad!';
      this.showBookingForm = false;

      setTimeout(() => {
        this.bookingSuccess = '';
      }, 3000);
    } catch (err: any) {
      this.bookingError = 'Misslyckades: ' + (err.message || 'Okänt fel');
    } finally {
      if (this.bookingFormComponent) {
        this.bookingFormComponent.setLoading(false);
      }
    }
  }
}
