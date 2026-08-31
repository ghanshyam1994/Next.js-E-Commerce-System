import { ObjectId } from "mongodb";

export interface OrderItem {
  productId: ObjectId;

  variantId: ObjectId | null;

  name: string;

  sku: string | null;

  image: string | null;

  quantity: number;

  price: number;

  total: number;

  variantOptions?: Record<
    string,
    string
  >;
}

export interface ShippingAddress {
  firstName: string;

  lastName: string;

  email: string;

  phone: string;

  address1: string;

  address2?: string;

  city: string;

  state: string;

  postalCode: string;

  country: string;
}

export interface OrderPricing {
  subtotal: number;

  discount: number;

  shipping: number;

  tax: number;

  total: number;

  currency: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentProvider =
  | "razorpay"
  | "stripe";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export interface OrderPayment {
  provider: PaymentProvider;

  status: PaymentStatus;

  transactionId:
    | string
    | null;

  sessionId:
    | string
    | null;

  paidAt: Date | null;
}

export interface OrderDocument {
  _id?: ObjectId;

  orderNumber: string;

  userId: ObjectId;

  customerEmail: string;

  items: any[];

  pricing: {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
    currency: string;
  };

  shippingAddress: any;

  payment: OrderPayment;

  status: OrderStatus;

  notes?: string;

  createdAt: Date;

  updatedAt: Date;
}