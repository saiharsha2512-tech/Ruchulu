export type DishCategory =
  | 'Vegetarian'
  | 'Non-Vegetarian'
  | 'Seafood'
  | 'Breakfast'
  | 'Snacks'
  | 'Sweets'
  | 'Drinks';

export type AndhraRegion =
  | 'Coastal Andhra'
  | 'Godavari'
  | 'Krishna-Guntur'
  | 'Rayalaseema'
  | 'North Andhra';

export interface Dish {
  _id: string;
  slug: string;
  name: string;
  teluguName?: string;
  category: DishCategory;
  region: AndhraRegion;
  description: string;
  price: number;
  isSamplePrice: boolean;
  isVeg: boolean;
  isSeafood?: boolean;
  spiceLevel: number;
  image: string;
  featured: boolean;
  available: boolean;
  tags?: string[];
}

export interface RegionInfo {
  slug: string;
  name: AndhraRegion;
  teluguName: string;
  tagline: string;
  description: string;
  signatureElements: string[];
  featuredDishes: string[];
  image: string;
  accentColor: string;
}

export interface CartItem {
  dish: Dish;
  quantity: number;
}

export interface StatusHistoryEntry {
  status: string;
  note?: string;
  at: string;
}

export interface CustomerProfile {
  _id: string;
  name: string;
  email: string;
  phone: string;
  savedAddress?: string;
  role: 'customer';
  createdAt?: string;
}

export interface OrderRecord {
  _id: string;
  orderNumber: string;
  customerId?: string | null;
  customerName: string;
  phone: string;
  email?: string;
  orderType: 'delivery' | 'pickup';
  address?: string;
  notes?: string;
  items: { dishId: string; slug?: string; name: string; price: number; quantity: number; isVeg: boolean }[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  statusHistory?: StatusHistoryEntry[];
  paymentMethod: 'pay_at_restaurant' | 'cod' | 'razorpay';
  paymentStatus: 'unpaid' | 'pending_gateway' | 'paid' | 'failed' | 'unavailable_test_mode';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  isTestOrder?: boolean;
  createdAt: string;
}

export interface PublicTrackingOrder {
  orderNumber: string;
  orderType: 'delivery' | 'pickup';
  status: OrderRecord['status'];
  statusHistory: StatusHistoryEntry[];
  items: { name: string; quantity: number }[];
  total: number;
  paymentStatus: OrderRecord['paymentStatus'];
  createdAt: string;
  isTestOrder?: boolean;
}

export interface ReservationRecord {
  _id: string;
  confirmationCode: string;
  customerId?: string | null;
  guestName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  partySize: number;
  seatingZone: string;
  occasion?: string;
  specialRequests?: string;
  status: 'requested' | 'confirmed' | 'seated' | 'cancelled';
  statusHistory?: StatusHistoryEntry[];
  isTestReservation?: boolean;
  createdAt: string;
}

export interface AvailabilitySlot {
  time: string;
  capacity: number;
  booked: number;
  remaining: number;
  available: boolean;
  reason: 'past' | 'full' | null;
}

export interface ContactMessageRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'resolved';
  adminNotes?: string;
  createdAt: string;
}

export interface AdminSummary {
  dishesCount: number;
  ordersCount: number;
  activeOrders: number;
  revenue: number;
  reservationsCount: number;
  customersCount: number;
  unreadMessagesCount: number;
}
