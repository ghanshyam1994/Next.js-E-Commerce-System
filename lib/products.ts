import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/db";
import type {
  Product,
  ProductVariant,
} from "@/types/product";

export async function getProductBySlug(
  slug: string
) {
  const db = await getDatabase();

  const product =
    await db.collection("products").findOne({
      slug,
      status: "active",
    });

  if (!product) {
    return null;
  }

  return {
    _id: product._id.toString(),

    name: product.name,

    slug: product.slug,

    description:
      product.description || "",

    shortDescription:
      product.shortDescription || "",

    images: Array.isArray(product.images)
      ? product.images
      : [],

    price:
      product.price ?? 0,

    compareAtPrice:
      product.compareAtPrice ??
      null,

    sku:
      product.sku || "",

    categoryId:
      product.categoryId
        ? product.categoryId.toString()
        : "",

    variants: (
      product.variants || []
    ).map((variant: any) => ({
      _id: variant._id
        ? variant._id.toString()
        : undefined,

      sku:
        variant.sku || "",

      price:
        variant.price ?? 0,

      compareAtPrice:
        variant.compareAtPrice ??
        null,

      inventory:
        variant.inventory ??
        variant.stock ??
        0,

      options:
        variant.options || {},
    })),

    inventory:
      product.inventory ?? 0,

    tags: Array.isArray(product.tags)
      ? product.tags
      : [],

    featured:
      Boolean(product.featured),

    status:
      product.status || "active",

    seo: {
      title:
        product.seo?.title || "",

      description:
        product.seo?.description || "",

      keywords:
        Array.isArray(
          product.seo?.keywords
        )
          ? product.seo.keywords
          : [],
    },

    createdAt:
      product.createdAt instanceof Date
        ? product.createdAt.toISOString()
        : product.createdAt
          ? String(product.createdAt)
          : null,

    updatedAt:
      product.updatedAt instanceof Date
        ? product.updatedAt.toISOString()
        : product.updatedAt
          ? String(product.updatedAt)
          : null,
  };
}