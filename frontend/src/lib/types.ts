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

export interface OrderRecord {
  _id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email?: string;
  orderType: 'delivery' | 'pickup';
  address?: string;
  notes?: string;
  items: { dishId: string; name: string; price: number; quantity: number; isVeg: boolean }[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  paymentMethod: 'pay_at_restaurant' | 'cod' | 'razorpay_pending';
  paymentStatus: 'unpaid' | 'pending_gateway' | 'paid';
  isTestOrder?: boolean;
  createdAt: string;
}

export interface ReservationRecord {
  _id: string;
  confirmationCode: string;
  guestName: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  partySize: number;
  seatingZone: string;
  occasion?: string;
  specialRequests?: string;
  status: string;
  isTestReservation?: boolean;
  createdAt: string;
}
