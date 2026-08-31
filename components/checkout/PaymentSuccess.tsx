"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface PaymentSuccessProps {
  orderNumber: string;
}

type PaymentState =
  | "checking"
  | "paid"
  | "pending"
  | "failed"
  | "error";

interface OrderStatus {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentProvider: string | null;
  total: number;
  currency: string;
}

export default function PaymentSuccess({
  orderNumber,
}: PaymentSuccessProps) {
  const [state, setState] =
    useState<PaymentState>(
      "checking"
    );

  const [order, setOrder] =
    useState<OrderStatus | null>(
      null
    );

    useEffect(() => {
        let cancelled = false;

        let attempts = 0;

        const maxAttempts = 10;

        async function checkPayment() {
            try {
                const response =
                    await fetch(
                    `/api/orders/${encodeURIComponent(
                        orderNumber
                    )}/payment-status`,
                    {
                        cache: "no-store",
                    }
                    );

                const result =  await response.json();

                if (cancelled) {
                    return;
                }

                if (!response.ok) {
                    setState("error");
                    return;
                }

                setOrder(result.order);

                if (
                    result.order.paymentStatus ===
                    "paid"
                ) {
                    setState("paid");
                    return;
                }

                if (
                    result.order.paymentStatus ===
                    "failed"
                ) {
                    setState("failed");
                    return;
                }

                attempts++;

                if (attempts < maxAttempts) {
                    setTimeout(
                    checkPayment,
                    2000
                    );
                } else {
                    setState("pending");
                }
            } catch (error) {
                console.error(error);

                if (!cancelled) {
                    setState("error");
                }
            }
        }

        checkPayment();

        return () => {
            cancelled = true;
        };
    }, [orderNumber]);

  if (state === "checking") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <h1 className="mt-6 text-2xl font-bold">
            Checking your payment
          </h1>

          <p className="mt-2 text-gray-500">
            Please wait while we confirm
            your payment.
          </p>
        </div>
      </main>
    );
  }

  if (state === "paid") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
            ✓
          </div>

          <h1 className="mt-6 text-3xl font-bold">
            Payment Successful
          </h1>

          <p className="mt-3 text-gray-500">
            Thank you! Your order has been
            confirmed.
          </p>

          <div className="mt-8 rounded-2xl bg-gray-50 p-5 text-left">
            <div className="flex justify-between">
              <span className="text-gray-500">
                Order
              </span>

              <span className="font-semibold">
                #{orderNumber}
              </span>
            </div>

            {order && (
              <div className="mt-3 flex justify-between">
                <span className="text-gray-500">
                  Total
                </span>

                <span className="font-semibold">
                  {order.currency}{" "}
                  {order.total.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/account/orders/${encodeURIComponent(
                orderNumber
              )}`}
              className="flex-1 rounded-xl bg-black px-5 py-3 font-semibold text-white"
            >
              View Order
            </Link>

            <Link
              href="/shop"
              className="flex-1 rounded-xl border border-gray-300 px-5 py-3 font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (state === "pending") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 text-2xl">
            …
          </div>

          <h1 className="mt-6 text-2xl font-bold">
            Payment is being confirmed
          </h1>

          <p className="mt-3 text-gray-500">
            We received your payment request,
            but the payment gateway hasn't
            confirmed it yet.
          </p>

          <p className="mt-4 text-sm text-gray-400">
            Order #{orderNumber}
          </p>

          <Link
            href={`/account/orders/${encodeURIComponent(
              orderNumber
            )}`}
            className="mt-8 inline-block rounded-xl bg-black px-6 py-3 font-semibold text-white"
          >
            View Order
          </Link>
        </div>
      </main>
    );
  }

  if (state === "failed") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-2xl text-red-600">
            ×
          </div>

          <h1 className="mt-6 text-2xl font-bold">
            Payment Failed
          </h1>

          <p className="mt-3 text-gray-500">
            Your payment wasn't completed.
          </p>

          <Link
            href="/checkout"
            className="mt-8 inline-block rounded-xl bg-black px-6 py-3 font-semibold text-white"
          >
            Return to Checkout
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="rounded-2xl bg-white p-8 text-center">
        <h1 className="text-2xl font-bold">
          Something went wrong
        </h1>

        <p className="mt-2 text-gray-500">
          We couldn't verify your order.
        </p>

        <Link
          href="/account/orders"
          className="mt-6 inline-block rounded-xl bg-black px-6 py-3 text-white"
        >
          View My Orders
        </Link>
      </div>
    </main>
  );
}