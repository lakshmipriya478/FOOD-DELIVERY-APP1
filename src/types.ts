export type OrderStatus =
  | 'Confirmed'
  | 'Preparing'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod =
  | 'UPI'
  | 'Credit / Debit Card'
  | 'Net Banking'
  | 'Cash on Delivery';

export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  defaultAddress: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  neighborhood: string;
  deliveryMinutes: string;
  rating: number;
  reviewCount: number;
  priceForTwo: number;
  imageUrl: string;
  featuredNote: string;
  isVegFriendly: boolean;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  category: string;
  price: number;
  isVeg: boolean;
  isAvailable: boolean;
  isPopular?: boolean;
  imageUrl: string;
  artworkKey:
    | 'pizza'
    | 'biryani'
    | 'burger'
    | 'ramen'
    | 'dosa'
    | 'grill'
    | 'dessert'
    | 'drink'
    | 'salad';
  prepMinutes: number;
}

export interface CartItem {
  menuItem: MenuItem;
  restaurantName: string;
  quantity: number;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  street: string;
  apartment: string;
  city: string;
  postalCode: string;
  instructions: string;
}

export interface OrderItemSnapshot {
  menuItemId: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  orderCode: string;
  userId: string | null;
  customerName: string;
  items: OrderItemSnapshot[];
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  paymentDetail: string;
  promoCode: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  etaMinutes: number;
  courierName: string;
  courierPhone: string;
  createdAt: string;
  updatedAt: string;
  timeline: OrderStatusEvent[];
}
