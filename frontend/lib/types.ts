export interface MenuItem {
  code: string;
  name: string;
  price: number;
}

export interface Restaurant {
  id: number;
  name: string;
  location: string;
  menu: MenuItem[];
}

export interface CartItem extends MenuItem {
  quantity?: number;
}

export interface Cart {
  items: MenuItem[];
  totalCost: number;
  isEmpty: boolean;
  restaurant: {
    id: number;
    name: string;
    location: string;
  } | null;
}

export interface User {
  userId: number;
  name: string;
  address: string;
  cart?: Cart;
}

export interface CheckoutRequest {
  userId: number;
  orderType: 'Delivery' | 'Pickup';
  paymentMethod: 'upi' | 'creditcard';
  upiId?: string;
  cardNumber?: string;
}

export interface OrderResponse {
  message: string;
  orderId: number;
  paymentStatus: string;
  orderType: string;
}
