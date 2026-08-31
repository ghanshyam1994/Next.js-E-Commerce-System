"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface OrderDetailsProps {
  orderNumber: string;
}

interface Order {
  orderNumber: string;

  status?: string;

  contact?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };

  shippingAddress?: {
    firstName?: string;
    lastName?: string;
    address1?: string;
    address2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };

  items?: Array<{
    name?: string;
    sku?: string;
    variantTitle?: string;
    quantity?: number;
    price?: number;
    total?: number;
    image?: string;
  }>;

  pricing?: {
    subtotal?: number;
    shipping?: number;
    tax?: number;
    total?: number;
    currency?: string;
  };

  payment?: {
    provider?: string;
    status?: string;
    transactionId?: string;
    paidAt?: string;
  };

  createdAt?: string;
}

export default function OrderDetails({
  orderNumber,
}: OrderDetailsProps) {
  const [order, setOrder] =
    useState<Order | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  async function loadOrder() {
    try {
      setLoading(true);
      setError("");

      const response =
        await fetch(
          `/api/account/orders/${encodeURIComponent(
            orderNumber
          )}`,
          {
            cache: "no-store",
          }
        );

      const result =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to load order"
        );
      }

      setOrder(
        result.order || null
      );
    } catch (error) {
      console.error(
        "Load customer order:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load order"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center">
        Loading order...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
        {error}
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center">
        Order not found.
      </div>
    );
  }

  const currency =
    order.pricing?.currency ||
    "USD";

  return (
    <div className="space-y-6">
      {/* Header */}

      <div>
        <Link
          href="/account/orders"
          className="text-sm text-gray-500 hover:text-black"
        >
          ← Back to orders
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold">
              Order #
              {order.orderNumber}
            </h1>

            {order.createdAt && (
              <p className="mt-1 text-sm text-gray-500">
                Placed on{" "}
                {new Date(
                  order.createdAt
                ).toLocaleString()}
              </p>
            )}
          </div>

          <span className="inline-flex w-fit rounded-full bg-gray-100 px-4 py-2 text-sm font-medium capitalize">
            {order.status ||
              "pending"}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Items */}

        <section className="rounded-2xl border bg-white p-6 lg:col-span-2">
          <h2 className="text-xl font-semibold">
            Order Items
          </h2>

          <div className="mt-5 divide-y">
            {order.items?.map(
              (item, index) => (
                <div
                  key={index}
                  className="flex gap-4 py-5"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={
                        item.name ||
                        "Product"
                      }
                      className="h-20 w-20 rounded-lg object-cover"
                    />
                  )}

                  <div className="flex-1">
                    <h3 className="font-medium">
                      {item.name ||
                        "Product"}
                    </h3>

                    {item.variantTitle && (
                      <p className="mt-1 text-sm text-gray-500">
                        {
                          item.variantTitle
                        }
                      </p>
                    )}

                    {item.sku && (
                      <p className="mt-1 text-xs text-gray-400">
                        SKU: {item.sku}
                      </p>
                    )}

                    <p className="mt-2 text-sm text-gray-500">
                      Qty:{" "}
                      {item.quantity ||
                        0}
                    </p>
                  </div>

                  <div className="font-semibold">
                    {currency}{" "}
                    {Number(
                      item.total ||
                        0
                    ).toFixed(2)}
                  </div>
                </div>
              )
            )}
          </div>
        </section>

        {/* Summary */}

        <aside className="space-y-6">
          <section className="rounded-2xl border bg-white p-6">
            <h2 className="font-semibold">
              Order Summary
            </h2>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <span>
                  Subtotal
                </span>

                <span>
                  {currency}{" "}
                  {Number(
                    order.pricing
                      ?.subtotal ||
                      0
                  ).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between">
                <span>
                  Shipping
                </span>

                <span>
                  {currency}{" "}
                  {Number(
                    order.pricing
                      ?.shipping ||
                      0
                  ).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Tax</span>

                <span>
                  {currency}{" "}
                  {Number(
                    order.pricing
                      ?.tax || 0
                  ).toFixed(2)}
                </span>
              </div>

              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>

                  <span>
                    {currency}{" "}
                    {Number(
                      order.pricing
                        ?.total ||
                        0
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Payment */}

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="font-semibold">
              Payment
            </h2>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>
                  Status
                </span>

                <span className="capitalize">
                  {order.payment
                    ?.status ||
                    "pending"}
                </span>
              </div>

              <div className="flex justify-between">
                <span>
                  Method
                </span>

                <span className="capitalize">
                  {order.payment
                    ?.provider ||
                    "—"}
                </span>
              </div>
            </div>
          </section>

          {/* Shipping */}

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="font-semibold">
              Shipping Address
            </h2>

            <div className="mt-4 text-sm leading-6 text-gray-600">
              {order.shippingAddress
                ?.firstName}{" "}
              {order.shippingAddress
                ?.lastName}

              <br />

              {
                order
                  .shippingAddress
                  ?.address1
              }

              {order.shippingAddress
                ?.address2 && (
                <>
                  <br />
                  {
                    order
                      .shippingAddress
                      .address2
                  }
                </>
              )}

              <br />

              {
                order
                  .shippingAddress
                  ?.city
              }

              {order.shippingAddress
                ?.state && (
                <>
                  ,{" "}
                  {
                    order
                      .shippingAddress
                      .state
                  }
                </>
              )}

              <br />

              {
                order
                  .shippingAddress
                  ?.postalCode
              }

              <br />

              {
                order
                  .shippingAddress
                  ?.country
              }
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}