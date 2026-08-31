"use client";

import Image from "next/image";

import { useCartStore } from "@/store/cartStore";

interface OrderSummaryProps {
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  loading?: boolean;
}

export default function OrderSummary({
  subtotal,
  shipping,
  tax,
  discount,
  total,
  loading = false,
}: OrderSummaryProps) {
  const items = useCartStore(
    (state) => state.items
  );

  return (
    <aside className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-semibold text-gray-900">
        Order Summary
      </h2>

      <div className="mt-6 space-y-5">
        {items.map((item) => (
          <div
            key={`${item.productId}-${
              item.variant?.id ?? "default"
            }`}
            className="flex gap-4"
          >
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  sizes="80px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-gray-400">
                  No image
                </div>
              )}

              <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-black px-1 text-xs font-medium text-white">
                {item.quantity}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-medium text-gray-900">
                {item.name}
              </h3>

              {item.variant && (
                <p className="mt-1 text-xs text-gray-500">
                  {Object.entries(
                    item.variant.options ?? {}
                  )
                    .map(
                      ([key, value]) =>
                        `${key}: ${value}`
                    )
                    .join(" • ")}
                </p>
              )}

              <p className="mt-2 text-sm font-semibold">
                $
                {(
                  item.price *
                  item.quantity
                ).toFixed(2)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="my-6 border-t border-gray-200" />

      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">
            Subtotal
          </span>

          <span className="font-medium">
            ${subtotal.toFixed(2)}
          </span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between">
            <span className="text-gray-500">
              Discount
            </span>

            <span className="font-medium text-green-600">
              -${discount.toFixed(2)}
            </span>
          </div>
        )}

        <div className="flex justify-between">
          <span className="text-gray-500">
            Shipping
          </span>

          <span className="font-medium">
            {shipping === 0
              ? "Free"
              : `$${shipping.toFixed(2)}`}
          </span>
        </div>

        <div className="flex justify-between">
          <span className="text-gray-500">
            Tax
          </span>

          <span className="font-medium">
            ${tax.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="my-6 border-t border-gray-200" />

      <div className="flex items-center justify-between">
        <span className="text-lg font-semibold">
          Total
        </span>

        <span className="text-2xl font-bold">
          {loading
            ? "..."
            : `$${total.toFixed(2)}`}
        </span>
      </div>

      <p className="mt-2 text-right text-xs text-gray-400">
        USD
      </p>
    </aside>
  );
}