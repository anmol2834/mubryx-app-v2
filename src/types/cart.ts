export interface CartItemOption {
  id?: string;
  optionKey: string;
  optionValue: string;
  additionalPrice?: number;
}

export interface CartServiceMetadata {
  id: string;
  title: string;
  description: string;
  image?: string | null;
  duration?: string | null;
}

export interface CartItemPricing {
  listPrice: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CartItem {
  id: string;
  quantity: number;
  specialNotes?: string | null;
  options: CartItemOption[];
  service: CartServiceMetadata;
  pricing: CartItemPricing;
}

export interface CartAppliedCoupon {
  code: string;
  description?: string | null;
  discount: number;
}

export interface CartSummary {
  subtotal: number;
  discount: number;
  taxableAmount: number;
  tax: number;
  platformFee: number;
  total: number;
}

export interface CartResponse {
  cartId: string;
  status: 'ACTIVE' | 'CHECKOUT_STARTED' | 'PAYMENT_PENDING' | 'CHECKED_OUT' | 'ABANDONED' | 'EXPIRED' | 'MERGED';
  version: number;
  lastActivityAt: string;
  items: CartItem[];
  appliedCoupon: CartAppliedCoupon | null;
  summary: CartSummary;
}

export interface AddCartItemPayload {
  serviceId: string;
  quantity?: number;
  specialNotes?: string;
  options?: { optionKey: string; optionValue: string }[];
  expectedVersion?: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
  expectedVersion?: number;
}

export interface CheckoutPayload {
  addressId?: string;
  scheduleMode?: 'NOW' | 'SCHEDULED';
  scheduledDate?: string;
  scheduledTime?: string;
  paymentMethod?: 'CASH' | 'ONLINE' | 'UPI' | 'CARD';
  notes?: string;
  expectedCartVersion?: number;
  idempotencyKey?: string;
}

export interface CheckoutResponse {
  message: string;
  booking: any;
}
