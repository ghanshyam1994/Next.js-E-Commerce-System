import { z } from "zod";

const variantOptionSchema = z.object({
  name: z.string().trim().min(1),
  value: z.string().trim().min(1),
});

const productVariantSchema = z.object({
  name: z.string().trim().min(1),

  sku: z.string().trim().optional().default(""),

  price: z.coerce.number().min(0),

  compareAtPrice: z
    .union([
      z.coerce.number().min(0),
      z.null(),
      z.literal(""),
    ])
    .optional()
    .transform((value) =>
      value === "" || value === undefined
        ? null
        : value
    ),

  inventory: z.coerce.number().int().min(0),

  options: z
    .array(variantOptionSchema)
    .default([]),
});

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name is required")
    .max(200),

  slug: z
    .string()
    .trim()
    .min(2)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug can only contain lowercase letters, numbers and hyphens"
    ),

  description: z
    .string()
    .trim()
    .min(1, "Description is required"),

  shortDescription: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default(""),

  images: z
    .array(z.string().url())
    .default([]),

  price: z.coerce
    .number()
    .min(0, "Price cannot be negative"),

  compareAtPrice: z
    .union([
      z.coerce.number().min(0),
      z.null(),
      z.literal(""),
    ])
    .optional()
    .transform((value) =>
      value === "" || value === undefined
        ? null
        : value
    ),

  sku: z
    .string()
    .trim()
    .max(100)
    .optional()
    .default(""),

  categoryId: z
    .string()
    .min(1, "Category is required"),

  variants: z
    .array(productVariantSchema)
    .default([]),

  inventory: z.coerce
    .number()
    .int()
    .min(0)
    .default(0),

  tags: z
    .array(z.string().trim().min(1))
    .default([]),

  featured: z
    .boolean()
    .default(false),

  status: z
    .enum(["draft", "active", "archived"])
    .default("draft"),

  seo: z
    .object({
      title: z
        .string()
        .trim()
        .max(70)
        .optional()
        .default(""),

      description: z
        .string()
        .trim()
        .max(160)
        .optional()
        .default(""),

      keywords: z
        .array(z.string().trim())
        .default([]),
    })
    .default({ 
        title: "",
        description: "",
        keywords: [],
    }),
});

export type ProductInput = z.infer<
  typeof productSchema
>;