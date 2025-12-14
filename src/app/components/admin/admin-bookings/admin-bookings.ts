import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Firestore, doc, updateDoc } from '@angular/fire/firestore';
import { BookingService } from '../../../services/booking';
import { PricingService, PriceRule } from '../../../services/pricing';
import { Booking } from '../../../models/models';
import { ConfirmModal } from '../../confirm-modal/confirm-modal';

@Component({
  selector: 'app-admin-bookings',
  imports: [CommonModule, FormsModule, ConfirmModal],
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

  // Booking creation
  showBookingForm = false;
  bookingError = '';
  bookingSuccess = '';
  bookingLoading = false;
  newBooking = {
    userName: '',
    userEmail: '',
    checkInDate: '',
    checkOutDate: '',
    message: '',
    payed: false
  };
  calculatedPrice: number | null = null;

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
    if (!this.showBookingForm) {
      this.resetBookingForm();
    }
  }

  resetBookingForm() {
    this.newBooking = {
      userName: '',
      userEmail: '',
      checkInDate: '',
      checkOutDate: '',
      message: '',
      payed: false
    };
    this.calculatedPrice = null;
    this.bookingError = '';
    this.bookingSuccess = '';
  }

  calculateBookingPrice() {
    if (!this.newBooking.checkInDate || !this.newBooking.checkOutDate) {
      this.calculatedPrice = null;
      return;
    }

    const startDate = new Date(this.newBooking.checkInDate);
    const endDate = new Date(this.newBooking.checkOutDate);

    if (startDate >= endDate) {
      this.calculatedPrice = null;
      return;
    }

    this.calculatedPrice = this.pricingService.calculatePrice(startDate, endDate, this.priceRules);
  }

  async createBooking() {
    this.bookingError = '';
    this.bookingSuccess = '';

    // Validation
    if (!this.newBooking.userName || !this.newBooking.userEmail || 
        !this.newBooking.checkInDate || !this.newBooking.checkOutDate) {
      this.bookingError = 'Vänligen fyll i alla obligatoriska fält';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.newBooking.userEmail)) {
      this.bookingError = 'Vänligen ange en giltig e-postadress';
      return;
    }

    const startDate = new Date(this.newBooking.checkInDate);
    const endDate = new Date(this.newBooking.checkOutDate);

    if (startDate >= endDate) {
      this.bookingError = 'Utcheckningsdatum måste vara efter incheckningsdatum';
      return;
    }

    this.bookingLoading = true;

    try {
      // Calculate days and price
      const numberOfDays = this.pricingService.getNights(startDate, endDate);
      const totalPrice = this.pricingService.calculatePrice(startDate, endDate, this.priceRules);

      await this.bookingService.createBooking({
        userId: 'admin-created',
        userName: this.newBooking.userName,
        userEmail: this.newBooking.userEmail,
        checkInDate: startDate,
        checkOutDate: endDate,
        numberOfDays: numberOfDays,
        totalPrice: totalPrice,
        payed: this.newBooking.payed,
        message: this.newBooking.message || undefined
      });

      this.bookingSuccess = 'Bokning skapad!';
      this.resetBookingForm();
      this.showBookingForm = false;

      setTimeout(() => {
        this.bookingSuccess = '';
      }, 3000);
    } catch (err: any) {
      this.bookingError = 'Misslyckades: ' + (err.message || 'Okänt fel');
    } finally {
      this.bookingLoading = false;
    }
  }
}
