import { ObjectId } from "mongodb";

export type PaymentTransactionStatus =
  | "pending"
  | "success"
  | "failed";

export type PaymentTransactionProvider =
  | "razorpay"
  | "stripe";

export interface PaymentTransactionDocument {
  _id?: ObjectId;

  provider: PaymentTransactionProvider;

  eventId: string;

  orderId: ObjectId;

  orderNumber: string;

  transactionId: string | null;

  sessionId: string | null;

  status: PaymentTransactionStatus;

  amount: number;

  currency: string;

  rawEvent?: unknown;

  createdAt: Date;

  processedAt: Date | null;
}