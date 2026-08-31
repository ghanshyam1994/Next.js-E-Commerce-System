export interface WishlistItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  compareAtPrice?: number | null;
  addedAt: number;
}

export interface WishlistState {
  items: WishlistItem[];

  addItem: (item: WishlistItem) => void;

  removeItem: (productId: string) => void;

  toggleItem: (item: WishlistItem) => void;

  hasItem: (productId: string) => boolean;

  clearWishlist: () => void;

  getItemCount: () => number;
}