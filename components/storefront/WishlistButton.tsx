"use client";

import Link from "next/link";

import { useWishlistStore } from "@/store/wishlistStore";

export default function WishlistButton() {
  const count =
    useWishlistStore(
      (state) =>
        state.items.length
    );

  return (
    <Link
      href="/wishlist"
      className="relative"
      aria-label="Wishlist"
    >
      <span className="text-2xl">
        ♡
      </span>

      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-xs text-white">
          {count}
        </span>
      )}
    </Link>
  );
}