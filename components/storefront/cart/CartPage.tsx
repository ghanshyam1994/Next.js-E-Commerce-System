"use client";

import Link from "next/link";

import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  const items = useCartStore(
      (state) => state.items
    );

  const updateQuantity = useCartStore(
      (state) => state.updateQuantity
    );

  const removeItem = useCartStore(
      (state) => state.removeItem
    );

  const clearCart = useCartStore(
      (state) => state.clearCart
    );

  const subtotal =  useCartStore(
      (state) => state.getSubtotal()
    );

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-20 text-center">

        <h1 className="text-3xl font-bold">
          Your Cart is Empty
        </h1>

        <p className="mt-3 text-gray-500">
          Add some products to your cart.
        </p>

        <Link
          href="/shop"
          className="mt-8 inline-block rounded-xl bg-black px-6 py-3 text-white"
        >
          Continue Shopping
        </Link>

      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">

      <div className="mb-10 flex items-center justify-between">

        <h1 className="text-3xl font-bold">
          Your Cart
        </h1>

        <button
          type="button"
          onClick={clearCart}
          className="text-sm text-red-600"
        >
          Clear Cart
        </button>

      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_350px]">

        <div className="space-y-6">

          {items.map((item) => {               
            const variantId = item.variant?.id;
            return (
              <div
                key={`${item.productId}-${variantId}`}
                className="flex gap-5 border-b pb-6 " data-ids={`${JSON.stringify(item, null, 2)}`}
              >

                <img
                  src={item.image}
                  alt={item.name}
                  className="h-28 w-28 rounded-lg object-cover"
                />

                <div className="flex-1">

                  <Link
                    href={`/products/${item.slug}`}
                    className="font-semibold"
                  >
                    {item.name}
                  </Link>

                  {item.variant && (
                    <p className="mt-1 text-sm text-gray-500">
                      {item.variant.name ||
                        Object.entries(
                          item.variant
                            .options || {}
                        )
                          .map(
                            ([key, value]) =>
                              `${key}: ${value}`
                          )
                          .join(" / ")}
                    </p>
                  )}

                  <p className="mt-2 font-medium">
                    $                    
                    {item.price.toFixed(
                      2
                    )}
                  </p>

                  <div className="mt-4 flex items-center gap-4">

                    <div className="flex items-center rounded-lg border">

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.quantity,
                            variantId
                          )
                        }
                        className="px-3 py-2"
                      >
                        −
                      </button>

                      <span className="px-3">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        disabled={
                          !!item.variant &&
                          item.quantity >=
                            item.variant
                              .stock
                        }
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.quantity +
                              1,
                            variantId
                          )
                        }
                        className="px-3 py-2"
                      >
                        +
                      </button>

                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        removeItem(
                          item.productId,
                          variantId
                        )
                      }
                      className="text-sm text-red-600"
                    >
                      Remove
                    </button>

                  </div>

                </div>

                <div className="font-semibold">
                  $
                  {(
                    item.price *
                    item.quantity
                  ).toFixed(2)}
                </div>

              </div>
            );
          })}

        </div>

        {/* Summary */}

        <aside className="h-fit rounded-xl border p-6">

          <h2 className="text-xl font-semibold">
            Order Summary
          </h2>

          <div className="mt-6 flex justify-between">
            <span>Subtotal</span>

            <span className="font-semibold">
              ${subtotal.toFixed(2)}
            </span>
          </div>

          <div className="mt-3 flex justify-between text-sm text-gray-500">
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>

          <div className="my-6 border-t" />

          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>

            <span>
              ${subtotal.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <Link
                type="button"
                href="/checkout"
                className="mt-6 w-full rounded-xl bg-black px-5 py-4 font-semibold text-white text-center"
            >
                Checkout
            </Link>
          </div>

        </aside>

      </div>

    </main>
  );
}