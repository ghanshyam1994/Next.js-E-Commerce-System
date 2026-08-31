import type { CartItem } from "@/types/cart";

export async function syncCartWithServer(
  items: CartItem[]
) {
  if (!items.length) {
    return;
  }

  const response = await fetch(
    "/api/cart/sync",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        items: items.map((item) => ({
          productId:
            item.productId,

          variantId:
            item.variant?.id || null,

          quantity:
            item.quantity,
        })),
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      "Failed to sync cart"
    );
  }

  return response.json();
}