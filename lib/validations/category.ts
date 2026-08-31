import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name is required")
    .max(100),

  slug: z
    .string()
    .trim()
    .min(2)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Invalid slug"
    ),

  description: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .default(""),

  image: z
    .string()
    .optional()
    .default(""),

  parentId: z
    .string()
    .nullable()
    .optional()
    .default(null),

  status: z
    .enum(["active", "draft"])
    .default("active"),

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
    })
    .default({ title: "",
  description: "",}),
});

export type CategoryInput =
  z.infer<typeof categorySchema>;