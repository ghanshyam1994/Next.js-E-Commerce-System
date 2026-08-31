"use client";

import { useState } from "react";

import RazorpayPayment from "./RazorpayPayment";
import StripePayment from "./StripePayment";

interface PaymentMethodProps {
  orderNumber: string;
}

type Provider =
  | "razorpay"
  | "stripe";

export default function PaymentMethod({
  orderNumber,
}: PaymentMethodProps) {
  const [provider, setProvider] =
    useState<Provider>("razorpay");

  return (
    <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6">
      <div>
        <h2 className="text-xl font-semibold">
          Payment Method
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Choose how you would like to pay.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() =>
            setProvider("razorpay")
          }
          className={`rounded-xl border p-4 text-left ${
            provider === "razorpay"
              ? "border-black bg-gray-50"
              : "border-gray-200"
          }`}
        >
          <div className="font-semibold">
            Razorpay
          </div>

          <div className="mt-1 text-sm text-gray-500">
            UPI, cards, net banking and
            more
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setProvider("stripe")
          }
          className={`rounded-xl border p-4 text-left ${
            provider === "stripe"
              ? "border-black bg-gray-50"
              : "border-gray-200"
          }`}
        >
          <div className="font-semibold">
            Stripe
          </div>

          <div className="mt-1 text-sm text-gray-500">
            International cards and
            supported payment methods
          </div>
        </button>
      </div>

      <div className="pt-2">
        {provider === "razorpay" ? (
          <RazorpayPayment
            orderNumber={orderNumber}
          />
        ) : (
          <StripePayment
            orderNumber={orderNumber}
          />
        )}
      </div>
    </div>
  );
}