"use client";

import { useState } from "react";

interface StripePaymentProps {
  orderNumber: string;
}

export default function StripePayment({
  orderNumber,
}: StripePaymentProps) {
  const [loading, setLoading] =
    useState(false);

  const startPayment = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "/api/payments/create",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            orderNumber,

            provider: "stripe",
          }),
        }
      );

      const result =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to create Stripe payment"
        );
      }

      const url =
        result.payment?.url;

      if (!url) {
        throw new Error(
          "Stripe checkout URL was not returned"
        );
      }

      /*
       * Redirect customer to
       * Stripe Checkout.
       */
      window.location.href = url;
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to start payment"
      );

      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={startPayment}
      disabled={loading}
      className="w-full rounded-xl border border-gray-300 bg-white px-6 py-4 font-semibold text-gray-900 disabled:opacity-50"
    >
      {loading
        ? "Opening Stripe..."
        : "Pay with Stripe"}
    </button>
  );
}