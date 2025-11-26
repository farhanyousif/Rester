export enum RoomType {
  SINGLE = 'Single',
  DOUBLE = 'Double',
  SUITE = 'Suite',
  DELUXE = 'Deluxe',
}

export enum RoomStatus {
  AVAILABLE = 'Available',
  BOOKED = 'Booked',
  MAINTENANCE = 'Maintenance',
  CLEANING = 'Cleaning',
}

export enum BookingStatus {
  CONFIRMED = 'Confirmed',
  CHECKED_IN = 'Checked In',
  CHECKED_OUT = 'Checked Out',
  CANCELLED = 'Cancelled',
}

export enum Role {
  ADMIN = 'Admin',
  STAFF = 'Staff',
}

export interface User {
  id: string;
  username: string;
  password: string; // In a real app, this would be hashed
  role: Role;
  name: string;
}

export interface Room {
  id: string;
  number: string;
  type: RoomType;
  price: number;
  status: RoomStatus;
  description: string;
  amenities: string[];
  imageUrl: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  loyaltyPoints: number;
  joinedDate: string;
}

export interface Booking {
  id: string;
  roomId: string;
  customerId: string;
  customerName: string; // Denormalized for easier display
  roomNumber: string; // Denormalized
  roomType: RoomType;
  checkIn: string; // ISO Date string
  checkOut: string; // ISO Date string
  status: BookingStatus;
  totalPrice: number;
}

export interface DashboardStats {
  totalRooms: number;
  availableRooms: number;
  bookedRooms: number;
  maintenanceRooms: number;
  todayCheckIns: number;
  todayCheckOuts: number;
  revenue: number;
}