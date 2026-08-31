import { z } from "zod";

export const shippingAddressSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "First name is required")
    .max(50, "First name is too long"),

  lastName: z
    .string()
    .trim()
    .min(2, "Last name is required")
    .max(50, "Last name is too long"),

  email: z
    .string()
    .trim()
    .email("Enter a valid email address"),

  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number")
    .max(20, "Phone number is too long"),

  address1: z
    .string()
    .trim()
    .min(5, "Address is required")
    .max(150, "Address is too long"),

  address2: z
    .string()
    .trim()
    .max(150, "Address is too long")
    .optional()
    .or(z.literal("")),

  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(80, "City name is too long"),

  state: z
    .string()
    .trim()
    .min(2, "State is required")
    .max(80, "State name is too long"),

  postalCode: z
    .string()
    .trim()
    .min(3, "Postal code is required")
    .max(15, "Postal code is too long"),

  country: z
    .string()
    .trim()
    .length(2, "Invalid country code")
    .transform((value) =>
      value.toUpperCase()
    ),
});

export const checkoutItemSchema =
  z.object({
    productId: z
      .string()
      .min(1, "Product is required"),

    variantId: z
      .string()
      .nullable()
      .optional(),

    quantity: z
      .number()
      .int()
      .min(1, "Quantity must be at least 1"),
  });

export const checkoutSchema = z.object({
  shippingAddress: z.object({
    firstName: z
      .string()
      .min(2, "First name is required"),

    lastName: z
      .string()
      .min(2, "Last name is required"),

    email: z
      .string()
      .email("Enter a valid email address"),

    phone: z
      .string()
      .min(7, "Phone number is required"),

    address1: z
      .string()
      .min(3, "Address is required"),

    address2: z
      .string()
      .optional()
      .or(z.literal("")),

    city: z
      .string()
      .min(2, "City is required"),

    state: z
      .string()
      .min(2, "State is required"),

    postalCode: z
      .string()
      .min(3, "Postal code is required"),

    country: z
      .string()
      .min(2, "Country is required"),
  }),
});

export const checkoutRequestSchema =
  checkoutSchema.extend({
    items: z
      .array(checkoutItemSchema)
      .min(1, "Your cart is empty"),
  });

export type ShippingAddress = z.infer<
  typeof shippingAddressSchema
>;

export type CheckoutItem = z.infer<
  typeof checkoutItemSchema
>;

export type CheckoutInput = z.infer<
  typeof checkoutSchema
>;

export type CheckoutRequest =
  z.infer<typeof checkoutRequestSchema>;

