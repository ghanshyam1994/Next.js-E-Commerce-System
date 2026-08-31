import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  CartItem,
  CartState,
} from "@/types/cart";

function getItemKey(
  productId: string,
  variantId?: string
) {
  return variantId
    ? `${productId}-${variantId}`
    : productId;
}

export const useCartStore =
  create<CartState>()(
    persist(
      (set, get) => ({
        items: [],

        addItem: (newItem) => {
            set((state) => {
                const existingItemIndex =
                state.items.findIndex(
                    (item) =>
                    item.productId ===
                        newItem.productId &&
                    (
                        item.variant?.id ?? null
                    ) ===
                        (
                        newItem.variant?.id ??
                        null
                        )
                );

                if (
                existingItemIndex !== -1
                ) {
                const items = [
                    ...state.items,
                ];

                items[
                    existingItemIndex
                ] = {
                    ...items[
                    existingItemIndex
                    ],

                    quantity:
                    items[
                        existingItemIndex
                    ].quantity +
                    newItem.quantity,
                };

                return {
                    items,
                };
                }

                return {
                items: [
                    ...state.items,
                    newItem,
                ],
                };
            });
            },

        removeItem: (
            productId,
            variantId
        ) => {
        set((state) => ({
            items:
            state.items.filter(
                (item) => {
                const sameProduct =
                    item.productId ===
                    productId;

                const sameVariant =
                    (
                    item.variant?.id ??
                    null
                    ) ===
                    (
                    variantId ??
                    null
                    );

                return !(
                    sameProduct &&
                    sameVariant
                );
                }
            ),
        }));
        },

        updateQuantity: (
            productId,
            quantity,
            variantId
        ) => {
        set((state) => ({
            items: state.items
            .map((item) => {
                const sameProduct =
                item.productId ===
                productId;

                const sameVariant =
                (
                    item.variant?.id ??
                    null
                ) ===
                (
                    variantId ??
                    null
                );

                if (
                sameProduct &&
                sameVariant
                ) {
                return {
                    ...item,
                    quantity:
                    Math.max(
                        1,
                        quantity
                    ),
                };
                }

                return item;
            }),
        }));
        },

        clearCart: () => {
          set({
            items: [],
          });
        },

        getItemCount: () => {
          return get().items.reduce(
            (total, item) =>
              total + item.quantity,
            0
          );
        },

        getSubtotal: () => {
          return get().items.reduce(
            (total, item) =>
              total +
              item.price *
                item.quantity,
            0
          );
        },
      }),
      {
        name: "ecommerce-cart",
      }
    )
  );