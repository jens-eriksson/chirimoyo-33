export interface User {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: 'admin' | 'customer';
  theme?: 'light' | 'dark';
}

export interface Booking {
  id?: string;
  userId: string;
  userName: string;
  userEmail: string;
  checkInDate: Date;
  checkOutDate: Date;
  numberOfDays: number;
  totalPrice: number;
  payed: boolean;
  message?: string;
  createdAt: Date;
}

export interface Availability {
  date: Date;
  available: boolean;
  bookingId?: string;
}
