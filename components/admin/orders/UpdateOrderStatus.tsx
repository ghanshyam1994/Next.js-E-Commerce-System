"use client";

import { useState } from "react";

interface Props {
  orderNumber: string;
  currentStatus: string;
  onUpdated: () => void;
}

const statuses = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export default function UpdateOrderStatus({
  orderNumber,
  currentStatus,
  onUpdated,
}: Props) {
  const [status, setStatus] =
    useState(currentStatus);

  const [saving, setSaving] =
    useState(false);

  async function updateStatus(
    value: string
  ) {
    try {
      setSaving(true);

      const response =
        await fetch(
          `/api/admin/orders/${encodeURIComponent(
            orderNumber
          )}/status`,
          {
            method: "PATCH",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              status: value,
            }),
          }
        );

      const result =
        await response.json();

      if (!response.ok) {
        throw new Error(
          result.message
        );
      }

      setStatus(value);

      onUpdated();
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to update order"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <select
      value={status}
      disabled={saving}
      onChange={(event) =>
        updateStatus(
          event.target.value
        )
      }
      className="rounded-xl border bg-white px-4 py-3 font-medium"
    >
      {statuses.map(
        (item) => (
          <option
            key={item}
            value={item}
          >
            {item
              .charAt(0)
              .toUpperCase() +
              item.slice(1)}
          </option>
        )
      )}
    </select>
  );
}