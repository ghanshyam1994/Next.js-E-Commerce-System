import { ObjectId } from "mongodb";

export type ProductStatus =
  | "draft"
  | "active"
  | "archived";

export interface ProductVariant {
  _id: ObjectId;

  name: string;

  sku?: string;

  price?: number;

  compareAtPrice?: number;

  inventory: number;

  options: {
    name: string;
    value: string;
  }[];
}

export interface ProductFormData {
     _id?: string | ObjectId;

  name: string;

  slug: string;

  description: string;

  shortDescription: string;

  images: string[];

  price: number;

  compareAtPrice?: number;

  sku: string;

  categoryId: string;

  variants: ProductVariant[];

  inventory: number;

  tags: string[];

  featured: boolean;

  status: ProductStatus;

  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
}

export interface Product {
  _id?: string | ObjectId;

  name: string;

  slug: string;

  description: string;

  shortDescription?: string;

  images: string[];

  price: number;

  compareAtPrice?: number;

  sku?: string;

  categoryId: string | ObjectId;

  variants: ProductVariant[];

  inventory: number;

  tags: string[];

  featured: boolean;

  status: ProductStatus;

  seo: {
    title?: string;
    description?: string;
    keywords?: string[];
  };

  createdAt: string | null;

  updatedAt: string | null;
}