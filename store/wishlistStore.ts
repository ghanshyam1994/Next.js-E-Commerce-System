import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  WishlistItem,
  WishlistState,
} from "@/types/wishlist";

export const useWishlistStore =
  create<WishlistState>()(
    persist(
      (set, get) => ({
        items: [],

        addItem: (item) => {
          set((state) => {
            const exists =
              state.items.some(
                (existing) =>
                  existing.productId ===
                  item.productId
              );

            if (exists) {
              return state;
            }

            return {
              items: [
                ...state.items,
                item,
              ],
            };
          });
        },

        removeItem: (productId) => {
          set((state) => ({
            items:
              state.items.filter(
                (item) =>
                  item.productId !==
                  productId
              ),
          }));
        },

        toggleItem: (item) => {
          const exists =
            get().items.some(
              (existing) =>
                existing.productId ===
                item.productId
            );

          if (exists) {
            get().removeItem(
              item.productId
            );
          } else {
            get().addItem(item);
          }
        },

        hasItem: (productId) => {
          return get().items.some(
            (item) =>
              item.productId ===
              productId
          );
        },

        clearWishlist: () => {
          set({
            items: [],
          });
        },

        getItemCount: () => {
          return get().items.length;
        },
      }),
      {
        name: "ecommerce-wishlist",
      }
    )
  );