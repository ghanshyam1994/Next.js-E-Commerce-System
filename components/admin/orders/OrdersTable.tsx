"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Order {
  orderNumber: string;

  contact?: {
    email?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
  };

  shippingAddress?: {
    email?: string;
    firstName?: string;
    lastName?: string;
  };

  customer?: {
    email?: string;
    firstName?: string;
    lastName?: string;
  };

  status: string;

  payment?: {
    status?: string;
    provider?: string;
  };

  pricing?: {
    total?: number;
    currency?: string;
  };

  items?: Array<{
    quantity?: number;
  }>;

  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function OrdersTable() {
  const [orders, setOrders] =
    useState<Order[]>([]);

  const [pagination, setPagination] =
    useState<Pagination | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState("");

  async function loadOrders(page = 1) {
    try {
      setLoading(true);

      const params =
        new URLSearchParams();

      params.set(
        "page",
        String(page)
      );

      params.set("limit", "20");

      if (search.trim()) {
        params.set(
          "search",
          search.trim()
        );
      }

      if (status) {
        params.set(
          "status",
          status
        );
      }

      const response =
        await fetch(
          `/api/admin/orders?${params.toString()}`,
          {
            cache: "no-store",
          }
        );

      const result =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to load orders"
        );
      }

      setOrders(
        Array.isArray(result.orders)
          ? result.orders
          : []
      );

      setPagination(
        result.pagination || null
      );
    } catch (error) {
      console.error(
        "Load orders error:",
        error
      );

      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  function handleSearch(
    event: React.FormEvent
  ) {
    event.preventDefault();

    loadOrders(1);
  }

  function getCustomerName(
    order: Order
  ) {
    const contact =
      order.contact;

    const customer =
      order.customer;

    const shipping =
      order.shippingAddress;

    const firstName =
      contact?.firstName ||
      customer?.firstName ||
      shipping?.firstName ||
      "";

    const lastName =
      contact?.lastName ||
      customer?.lastName ||
      shipping?.lastName ||
      "";

    const fullName =
      `${firstName} ${lastName}`.trim();

    return fullName || "Guest Customer";
  }

  function getCustomerEmail(
    order: Order
  ) {
    return (
      order.contact?.email ||
      order.customer?.email ||
      order.shippingAddress?.email ||
      "No email"
    );
  }

  function getItemCount(
    order: Order
  ) {
    return (
      order.items?.reduce(
        (total, item) =>
          total +
          Number(
            item.quantity || 0
          ),
        0
      ) || 0
    );
  }

  function formatPrice(
    order: Order
  ) {
    const currency =
      order.pricing?.currency ||
      "USD";

    const total =
      Number(
        order.pricing?.total || 0
      );

    return `${currency} ${total.toFixed(
      2
    )}`;
  }

  if (loading) {
    return (
      <div className="rounded-2xl border bg-white p-10 text-center text-gray-500">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Filters */}

      <div className="rounded-2xl border bg-white p-5">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 md:flex-row"
        >
          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
            placeholder="Search order, email or customer..."
            className="flex-1 rounded-xl border px-4 py-3 outline-none focus:border-black"
          />

          <select
            value={status}
            onChange={(event) => {
              const newStatus =
                event.target.value;

              setStatus(newStatus);

              setTimeout(() => {
                loadOrders(1);
              }, 0);
            }}
            className="rounded-xl border px-4 py-3"
          >
            <option value="">
              All statuses
            </option>

            <option value="pending">
              Pending
            </option>

            <option value="confirmed">
              Confirmed
            </option>

            <option value="processing">
              Processing
            </option>

            <option value="shipped">
              Shipped
            </option>

            <option value="delivered">
              Delivered
            </option>

            <option value="cancelled">
              Cancelled
            </option>

            <option value="refunded">
              Refunded
            </option>
          </select>

          <button
            type="submit"
            className="rounded-xl bg-black px-6 py-3 font-semibold text-white"
          >
            Search
          </button>
        </form>
      </div>

      {/* Orders */}

      <div className="overflow-hidden rounded-2xl border bg-white">
        {orders.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No orders found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-5 py-4 text-left text-sm">
                    Order
                  </th>

                  <th className="px-5 py-4 text-left text-sm">
                    Customer
                  </th>

                  <th className="px-5 py-4 text-left text-sm">
                    Items
                  </th>

                  <th className="px-5 py-4 text-left text-sm">
                    Payment
                  </th>

                  <th className="px-5 py-4 text-left text-sm">
                    Status
                  </th>

                  <th className="px-5 py-4 text-left text-sm">
                    Total
                  </th>

                  <th className="px-5 py-4" />
                </tr>
              </thead>

              <tbody>
                {orders.map(
                  (order) => (
                    <tr
                      key={
                        order.orderNumber
                      }
                      className="border-b last:border-0"
                    >
                      {/* Order */}

                      <td className="px-5 py-4">
                        <div className="font-semibold">
                          #
                          {
                            order.orderNumber
                          }
                        </div>

                        <div className="mt-1 text-xs text-gray-500">
                          {order.createdAt
                            ? new Date(
                                order.createdAt
                              ).toLocaleDateString()
                            : "—"}
                        </div>
                      </td>

                      {/* Customer */}

                      <td className="px-5 py-4">
                        <div className="font-medium">
                          {getCustomerName(
                            order
                          )}
                        </div>

                        <div className="text-sm text-gray-500">
                          {getCustomerEmail(
                            order
                          )}
                        </div>
                      </td>

                      {/* Items */}

                      <td className="px-5 py-4">
                        {getItemCount(
                          order
                        )}
                      </td>

                      {/* Payment */}

                      <td className="px-5 py-4">
                        <div className="capitalize">
                          {order.payment
                            ?.status ||
                            "pending"}
                        </div>

                        {order.payment
                          ?.provider && (
                          <div className="text-xs text-gray-500">
                            {
                              order
                                .payment
                                .provider
                            }
                          </div>
                        )}
                      </td>

                      {/* Status */}

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize">
                          {order.status ||
                            "pending"}
                        </span>
                      </td>

                      {/* Total */}

                      <td className="px-5 py-4 font-semibold">
                        {formatPrice(
                          order
                        )}
                      </td>

                      {/* View */}

                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/orders/${encodeURIComponent(
                            order.orderNumber
                          )}`}
                          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}

      {pagination &&
        pagination.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={
                pagination.page <= 1
              }
              onClick={() =>
                loadOrders(
                  pagination.page - 1
                )
              }
              className="rounded-lg border px-4 py-2 disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-gray-500">
              Page{" "}
              {pagination.page} of{" "}
              {
                pagination.totalPages
              }
            </span>

            <button
              type="button"
              disabled={
                pagination.page >=
                pagination.totalPages
              }
              onClick={() =>
                loadOrders(
                  pagination.page + 1
                )
              }
              className="rounded-lg border px-4 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
    </div>
  );
}