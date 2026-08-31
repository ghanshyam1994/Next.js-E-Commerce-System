export type PaymentProvider =
  | "razorpay"
  | "stripe";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export interface Payment {
  provider: PaymentProvider;

  status: PaymentStatus;

  transactionId: string | null;

  sessionId: string | null;

  paidAt: Date | null;
}