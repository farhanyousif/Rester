import { Room, Customer, Booking, RoomType, RoomStatus, BookingStatus, User, Role } from './types';

export const HERO_IMAGE = "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1920&q=80";

export const INITIAL_USERS: User[] = [
  {
    id: 'u1',
    username: 'admin',
    password: 'password',
    role: Role.ADMIN,
    name: 'System Administrator'
  },
  {
    id: 'u2',
    username: 'staff',
    password: 'password',
    role: Role.STAFF,
    name: 'Front Desk Staff'
  }
];

export const INITIAL_ROOMS: Room[] = [
  {
    id: 'r1',
    number: '101',
    type: RoomType.SINGLE,
    price: 100,
    status: RoomStatus.AVAILABLE,
    description: 'Cozy single room with a garden view.',
    amenities: ['Wi-Fi', 'TV', 'Coffee Maker'],
    imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'r2',
    number: '102',
    type: RoomType.DOUBLE,
    price: 150,
    status: RoomStatus.BOOKED,
    description: 'Spacious double room perfect for couples.',
    amenities: ['Wi-Fi', 'TV', 'Mini Bar', 'Balcony'],
    imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'r3',
    number: '201',
    type: RoomType.SUITE,
    price: 300,
    status: RoomStatus.AVAILABLE,
    description: 'Luxury suite with separate living area.',
    amenities: ['Wi-Fi', '4K TV', 'Jacuzzi', 'Kitchenette'],
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'r4',
    number: '202',
    type: RoomType.DELUXE,
    price: 220,
    status: RoomStatus.MAINTENANCE,
    description: 'Deluxe room with ocean view.',
    amenities: ['Wi-Fi', 'Smart TV', 'King Bed', 'Room Service'],
    imageUrl: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'r5',
    number: '301',
    type: RoomType.SINGLE,
    price: 95,
    status: RoomStatus.AVAILABLE,
    description: 'Compact room for the solo traveler.',
    amenities: ['Wi-Fi', 'Desk'],
    imageUrl: 'https://images.unsplash.com/photo-1505693416388-b0346efee539?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'r6',
    number: '302',
    type: RoomType.DOUBLE,
    price: 160,
    status: RoomStatus.CLEANING,
    description: 'Modern double room newly renovated.',
    amenities: ['Wi-Fi', 'AC', 'Safe'],
    imageUrl: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'r7',
    number: '401',
    type: RoomType.SUITE,
    price: 350,
    status: RoomStatus.BOOKED,
    description: 'Executive suite with panoramic city views.',
    amenities: ['Wi-Fi', 'Lounge Access', 'Butler Service'],
    imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'r8',
    number: '402',
    type: RoomType.DELUXE,
    price: 240,
    status: RoomStatus.AVAILABLE,
    description: 'Elegant deluxe room with premium bedding.',
    amenities: ['Wi-Fi', 'Premium Sound System', 'Rain Shower'],
    imageUrl: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=600&q=80',
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    name: 'John Doe',
    email: 'john@example.com',
    phone: '555-0101',
    loyaltyPoints: 120,
    joinedDate: '2023-01-15',
  },
  {
    id: 'c2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    phone: '555-0102',
    loyaltyPoints: 340,
    joinedDate: '2023-03-22',
  },
  {
    id: 'c3',
    name: 'Robert Brown',
    email: 'robert@example.com',
    phone: '555-0103',
    loyaltyPoints: 50,
    joinedDate: '2023-06-10',
  },
  {
    id: 'c4',
    name: 'Emily Davis',
    email: 'emily@example.com',
    phone: '555-0104',
    loyaltyPoints: 210,
    joinedDate: '2023-08-05',
  },
  {
    id: 'c5',
    name: 'Michael Wilson',
    email: 'michael@example.com',
    phone: '555-0105',
    loyaltyPoints: 0,
    joinedDate: '2023-10-01',
  },
];

const today = new Date().toISOString().split('T')[0];
const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    roomId: 'r2',
    customerId: 'c1',
    customerName: 'John Doe',
    roomNumber: '102',
    roomType: RoomType.DOUBLE,
    checkIn: yesterday,
    checkOut: tomorrow,
    status: BookingStatus.CHECKED_IN,
    totalPrice: 300,
  },
  {
    id: 'b2',
    roomId: 'r7',
    customerId: 'c2',
    customerName: 'Jane Smith',
    roomNumber: '401',
    roomType: RoomType.SUITE,
    checkIn: today,
    checkOut: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    status: BookingStatus.CONFIRMED,
    totalPrice: 1050,
  },
  {
    id: 'b3',
    roomId: 'r4',
    customerId: 'c3',
    customerName: 'Robert Brown',
    roomNumber: '202',
    roomType: RoomType.DELUXE,
    checkIn: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    checkOut: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    status: BookingStatus.CONFIRMED,
    totalPrice: 440,
  },
  {
    id: 'b4',
    roomId: 'r1',
    customerId: 'c4',
    customerName: 'Emily Davis',
    roomNumber: '101',
    roomType: RoomType.SINGLE,
    checkIn: yesterday,
    checkOut: today,
    status: BookingStatus.CHECKED_OUT,
    totalPrice: 100,
  },
];