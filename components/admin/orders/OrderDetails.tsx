"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import UpdateOrderStatus from "./UpdateOrderStatus";

interface OrderDetailsProps {
  orderNumber: string;
}

interface Order {
  _id?: string;

  orderNumber: string;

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
    total?: number;
  }>;

  pricing?: {
    currency?: string;
    subtotal?: number;
    shipping?: number;
    tax?: number;
    total?: number;
  };

  payment?: {
    status?: string;
    provider?: string;
    transactionId?: string;
    sessionId?: string;
    paidAt?: string;
  };

  confirmationEmail?: {
    sent?: boolean;
    sentAt?: string;
    messageId?: string;
  };

  status?: string;

  createdAt?: string;
  updatedAt?: string;
}

interface Transaction {
  _id?: string;

  provider?: string;

  status?: string;

  transactionId?: string;

  eventId?: string;

  amount?: number;

  currency?: string;

  createdAt?: string;
}

export default function OrderDetails({
  orderNumber,
}: OrderDetailsProps) {
  const [order, setOrder] =
    useState<Order | null>(null);

  const [
    transactions,
    setTransactions,
  ] = useState<Transaction[]>([]);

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
          `/api/admin/orders/${encodeURIComponent(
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

      setOrder(result.order || null);

      setTransactions(
        Array.isArray(
          result.transactions
        )
          ? result.transactions
          : []
      );
    } catch (error) {
      console.error(
        "Load order:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to load order"
      );

      setOrder(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center text-gray-500">
        Loading order...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center text-red-600">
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

  const contact =
    order.contact || {};

  const shippingAddress =
    order.shippingAddress || {};

  const pricing =
    order.pricing || {};

  const payment =
    order.payment || {};

  const customerFirstName =
    contact.firstName || "";

  const customerLastName =
    contact.lastName || "";

  const customerName =
    `${customerFirstName} ${customerLastName}`.trim() ||
    "Guest Customer";

  return (
    <div className="space-y-6">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/orders"
            className="text-sm text-gray-500 hover:text-black"
          >
            ← Back to orders
          </Link>

          <h1 className="mt-3 text-3xl font-bold">
            Order #{order.orderNumber}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {order.createdAt
              ? new Date(
                  order.createdAt
                ).toLocaleString()
              : "Date unavailable"}
          </p>
        </div>

        <UpdateOrderStatus
          orderNumber={
            order.orderNumber
          }
          currentStatus={
            order.status || "pending"
          }
          onUpdated={loadOrder}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* LEFT */}

        <div className="space-y-6 lg:col-span-2">
          {/* ITEMS */}

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="text-xl font-semibold">
              Items
            </h2>

            {!order.items?.length ? (
              <p className="mt-5 text-sm text-gray-500">
                No items found.
              </p>
            ) : (
              <div className="mt-5 divide-y">
                {order.items.map(
                  (
                    item,
                    index
                  ) => (
                    <div
                      key={index}
                      className="flex items-center justify-between gap-4 py-4"
                    >
                      <div>
                        <div className="font-medium">
                          {item.name ||
                            "Unnamed product"}
                        </div>

                        {item.variantTitle && (
                          <div className="text-sm text-gray-500">
                            {
                              item.variantTitle
                            }
                          </div>
                        )}

                        {item.sku && (
                          <div className="text-xs text-gray-400">
                            SKU:{" "}
                            {item.sku}
                          </div>
                        )}

                        <div className="mt-1 text-sm text-gray-500">
                          Qty:{" "}
                          {item.quantity ||
                            0}
                        </div>
                      </div>

                      <div className="font-semibold">
                        {currency}{" "}
                        {Number(
                          item.total ||
                            0
                        ).toFixed(
                          2
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </section>

          {/* SHIPPING */}

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="text-xl font-semibold">
              Shipping Address
            </h2>

            <div className="mt-4 leading-7 text-gray-600">
              {(shippingAddress.firstName ||
                shippingAddress.lastName) && (
                <>
                  {
                    shippingAddress.firstName
                  }{" "}
                  {
                    shippingAddress.lastName
                  }
                  <br />
                </>
              )}

              {shippingAddress.address1 && (
                <>
                  {
                    shippingAddress.address1
                  }
                  <br />
                </>
              )}

              {shippingAddress.address2 && (
                <>
                  {
                    shippingAddress.address2
                  }
                  <br />
                </>
              )}

              {(shippingAddress.city ||
                shippingAddress.state) && (
                <>
                  {shippingAddress.city ||
                    ""}
                  {shippingAddress.state
                    ? `, ${shippingAddress.state}`
                    : ""}
                  <br />
                </>
              )}

              {shippingAddress.postalCode && (
                <>
                  {
                    shippingAddress.postalCode
                  }
                  <br />
                </>
              )}

              {shippingAddress.country ||
                "Country unavailable"}
            </div>
          </section>

          {/* TRANSACTIONS */}

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="text-xl font-semibold">
              Payment Transactions
            </h2>

            {transactions.length ===
            0 ? (
              <p className="mt-4 text-sm text-gray-500">
                No transactions.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {transactions.map(
                  (
                    transaction,
                    index
                  ) => (
                    <div
                      key={
                        transaction._id ||
                        index
                      }
                      className="rounded-xl bg-gray-50 p-4"
                    >
                      <div className="flex justify-between">
                        <span className="font-medium capitalize">
                          {transaction.provider ||
                            "Unknown"}
                        </span>

                        <span className="capitalize">
                          {transaction.status ||
                            "Unknown"}
                        </span>
                      </div>

                      <div className="mt-2 text-sm text-gray-500">
                        Transaction:{" "}
                        {transaction.transactionId ||
                          "—"}
                      </div>

                      <div className="mt-1 text-sm text-gray-500">
                        Event:{" "}
                        {transaction.eventId ||
                          "—"}
                      </div>

                      {transaction.amount !==
                        undefined && (
                        <div className="mt-1 text-sm text-gray-500">
                          Amount:{" "}
                          {transaction.currency ||
                            currency}{" "}
                          {Number(
                            transaction.amount
                          ).toFixed(
                            2
                          )}
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>
            )}
          </section>
        </div>

        {/* SIDEBAR */}

        <aside className="space-y-6">
          {/* CUSTOMER */}

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="font-semibold">
              Customer
            </h2>

            <div className="mt-4 text-sm text-gray-600">
              <div>
                {customerName}
              </div>

              <div className="mt-1">
                {contact.email ||
                  "No email"}
              </div>

              {contact.phone && (
                <div className="mt-1">
                  {contact.phone}
                </div>
              )}
            </div>
          </section>

          {/* SUMMARY */}

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="font-semibold">
              Order Summary
            </h2>

            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span>
                  Subtotal
                </span>

                <span>
                  {currency}{" "}
                  {Number(
                    pricing.subtotal ||
                      0
                  ).toFixed(
                    2
                  )}
                </span>
              </div>

              <div className="flex justify-between">
                <span>
                  Shipping
                </span>

                <span>
                  {currency}{" "}
                  {Number(
                    pricing.shipping ||
                      0
                  ).toFixed(
                    2
                  )}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Tax</span>

                <span>
                  {currency}{" "}
                  {Number(
                    pricing.tax || 0
                  ).toFixed(
                    2
                  )}
                </span>
              </div>

              <div className="border-t pt-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>

                  <span>
                    {currency}{" "}
                    {Number(
                      pricing.total ||
                        0
                    ).toFixed(
                      2
                    )}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* PAYMENT */}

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
                  {payment.status ||
                    "pending"}
                </span>
              </div>

              <div className="flex justify-between">
                <span>
                  Provider
                </span>

                <span className="capitalize">
                  {payment.provider ||
                    "—"}
                </span>
              </div>

              {payment.transactionId && (
                <div className="break-all pt-2 text-xs text-gray-500">
                  Transaction ID:
                  <br />
                  {
                    payment.transactionId
                  }
                </div>
              )}
            </div>
          </section>

          {/* EMAIL */}

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="font-semibold">
              Confirmation Email
            </h2>

            <div className="mt-4 text-sm">
              {order
                .confirmationEmail
                ?.sent ? (
                <div className="text-green-600">
                  Sent

                  {order
                    .confirmationEmail
                    .sentAt && (
                    <div className="mt-1 text-xs text-gray-400">
                      {new Date(
                        order
                          .confirmationEmail
                          .sentAt
                      ).toLocaleString()}
                    </div>
                  )}
                </div>
              ) : (
                <span className="text-yellow-600">
                  Not sent
                </span>
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}