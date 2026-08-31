import { ObjectId } from "mongodb";

export interface CartVariant {
  id: string;

  sku?: string;

  name?: string;

  options?: Record<
    string,
    string
  >;

  price: number;

  compareAtPrice?: number;

  stock: number;
}

export interface CartItem {
  productId: string;

  name: string;

  slug: string;

  image: string;

  variant: CartVariant | null;

  quantity: number;

  price: number;

  addedAt: number;
}

export interface CartState {
  items: CartItem[];

  addItem: (
    item: CartItem
  ) => void;

  removeItem: (
    productId: string,
    variantId?: string
  ) => void;

  updateQuantity: (
    productId: string,
    quantity: number,
    variantId?: string
  ) => void;

  clearCart: () => void;

  getItemCount: () => number;

  getSubtotal: () => number;
}