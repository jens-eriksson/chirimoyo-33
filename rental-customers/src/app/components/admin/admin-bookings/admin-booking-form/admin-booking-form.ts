import { Component, EventEmitter, Input, Output, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { provideNativeDateAdapter } from '@angular/material/core';
import { PricingService, PriceRule } from '../../../../services/pricing';
import { AuthService } from '../../../../services/auth';
import { User } from '../../../../models/models';

@Component({
  selector: 'app-admin-booking-form',
  imports: [CommonModule, FormsModule, MatDatepickerModule, MatInputModule, MatFormFieldModule, MatIconModule, MatSelectModule],
  providers: [provideNativeDateAdapter()],
  templateUrl: './admin-booking-form.html',
  styleUrl: './admin-booking-form.scss'
})
export class AdminBookingForm implements OnInit {
  @Input() show = false;
  @Input() priceRules: PriceRule[] = [];
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{
    userId: string;
    userName: string;
    userEmail: string;
    checkInDate: Date;
    checkOutDate: Date;
    message?: string;
  }>();

  pricingService = inject(PricingService);
  authService = inject(AuthService);

  users: User[] = [];
  usersLoading = false;
  newBooking = {
    userId: '',
    checkInDate: null as Date | null,
    checkOutDate: null as Date | null,
    message: ''
  };

  calculatedPrice: number | null = null;
  bookingLoading = false;

  async ngOnInit() {
    await this.loadUsers();
  }

  async loadUsers() {
    this.usersLoading = true;
    try {
      this.users = await this.authService.getAllUsers();
    } catch (err) {
      console.error('Error loading users:', err);
    } finally {
      this.usersLoading = false;
    }
  }

  onClose() {
    this.resetForm();
    this.close.emit();
  }

  calculateBookingPrice() {
    if (!this.newBooking.checkInDate || !this.newBooking.checkOutDate) {
      this.calculatedPrice = null;
      return;
    }

    const startDate = this.newBooking.checkInDate;
    const endDate = this.newBooking.checkOutDate;

    if (startDate >= endDate) {
      this.calculatedPrice = null;
      return;
    }

    this.calculatedPrice = this.pricingService.calculatePrice(startDate, endDate, this.priceRules);
  }

  onSave() {
    if (!this.newBooking.userId || 
        !this.newBooking.checkInDate || !this.newBooking.checkOutDate) {
      return;
    }

    const selectedUser = this.users.find(u => u.uid === this.newBooking.userId);
    if (!selectedUser) return;

    this.save.emit({
      userId: this.newBooking.userId,
      userName: selectedUser.displayName || selectedUser.email,
      userEmail: selectedUser.email,
      checkInDate: this.newBooking.checkInDate,
      checkOutDate: this.newBooking.checkOutDate,
      message: this.newBooking.message || undefined
    });

    this.resetForm();
  }

  resetForm() {
    this.newBooking = {
      userId: '',
      checkInDate: null,
      checkOutDate: null,
      message: ''
    };
    this.calculatedPrice = null;
  }

  setLoading(loading: boolean) {
    this.bookingLoading = loading;
  }
}
