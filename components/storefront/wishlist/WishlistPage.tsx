"use client";

import Link from "next/link";
import Image from "next/image";

import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";

export default function WishlistPage() {
  const items =
    useWishlistStore(
      (state) => state.items
    );

  const removeItem =
    useWishlistStore(
      (state) => state.removeItem
    );

  const addToCart =
    useCartStore(
      (state) => state.addItem
    );

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-20 text-center">

        <h1 className="text-3xl font-bold">
          Your Wishlist is Empty
        </h1>

        <p className="mt-3 text-gray-500">
          Save products you love here.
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

      <div className="mb-10">
        <h1 className="text-3xl font-bold">
          My Wishlist
        </h1>

        <p className="mt-2 text-gray-500">
          {items.length}{" "}
          {items.length === 1
            ? "item"
            : "items"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">

        {items.map((item) => (
          <div key={item.productId}>

            <Link
              href={`/products/${item.slug}`}
              className="group block"
            >
              <div className="overflow-hidden rounded-xl bg-gray-100">

                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={600}
                    height={600}
                    className="aspect-square w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex aspect-square items-center justify-center">
                    No Image
                  </div>
                )}

              </div>

              <h2 className="mt-4 font-medium">
                {item.name}
              </h2>

              <div className="mt-2 flex gap-2">

                <span className="font-semibold">
                  ${item.price.toFixed(2)}
                </span>

                {item.compareAtPrice &&
                  item.compareAtPrice >
                    item.price && (
                    <span className="text-gray-400 line-through">
                      $
                      {item.compareAtPrice.toFixed(
                        2
                      )}
                    </span>
                  )}

              </div>
            </Link>

            <div className="mt-4 flex gap-2">

              <button
                type="button"
                onClick={() => {
                  addToCart({
                    productId:
                      item.productId,

                    name: item.name,

                    slug: item.slug,

                    image: item.image,

                    variant: null,

                    quantity: 1,

                    price: item.price,

                    addedAt: Date.now(),
                  });
                }}
                className="flex-1 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white"
              >
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() =>
                  removeItem(
                    item.productId
                  )
                }
                className="rounded-lg border px-4 py-3 text-sm"
              >
                Remove
              </button>

            </div>

          </div>
        ))}

      </div>

    </main>
  );
}