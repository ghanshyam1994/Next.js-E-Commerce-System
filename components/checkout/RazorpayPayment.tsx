"use client";

import Script from "next/script";
import { useState } from "react";

interface RazorpayPaymentProps {
  orderNumber: string;
  onSuccess?: () => void;
}

export default function RazorpayPayment({
  orderNumber,
  onSuccess,
}: RazorpayPaymentProps) {
  const [loading, setLoading] =
    useState(false);

  const startPayment = async () => {
    try {
      setLoading(true);

      /*
       * Create Razorpay order
       * on the server.
       */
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
            provider: "razorpay",
          }),
        }
      );

      const result =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to create payment"
        );
      }

      const payment =
        result.payment;

      if (
        typeof window ===
        "undefined"
      ) {
        return;
      }

      const Razorpay =
        (window as any).Razorpay;

      if (!Razorpay) {
        throw new Error(
          "Razorpay SDK is not loaded"
        );
      }

      const options = {
        key: payment.key,

        amount:
          payment.amount,

        currency:
          payment.currency,

        name: "Your Store",

        description:
          `Order ${orderNumber}`,

        order_id:
          payment.orderId,

        handler: function (
          response: any
        ) {
          /*
           * DO NOT mark order as paid
           * here.
           *
           * The webhook will verify
           * the payment.
           */

          console.log(
            "Razorpay response:",
            response
          );

          window.location.href = `/checkout/success?order=${encodeURIComponent(orderNumber)}`;

          onSuccess?.();
        },

        modal: {
          ondismiss:
            function () {
              setLoading(false);
            },
        },

        theme: {
          color: "#000000",
        },
      };

      const razorpay =
        new Razorpay(options);

      razorpay.open();
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Payment failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      <button
        type="button"
        onClick={startPayment}
        disabled={loading}
        className="w-full rounded-xl bg-black px-6 py-4 font-semibold text-white disabled:opacity-50"
      >
        {loading
          ? "Opening Razorpay..."
          : "Pay with Razorpay"}
      </button>
    </>
  );
}