import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { checkoutSchema, checkoutRequestSchema } from "@/schemas/checkout";


interface CheckoutItem {
  productId: string;
  variantId?: string | null;
  quantity: number;
}

export async function POST(
  request: Request
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const validation = checkoutRequestSchema.safeParse(body);

    if (!validation.success) {
        return NextResponse.json(
            {
            success: false,
            message: "Invalid checkout data",
            errors:
                validation.error.flatten()
                .fieldErrors,
            },
            { status: 400 }
        );
    }

    const { items, shippingAddress, } = validation.data;

    /*const items: CheckoutItem[] =
      Array.isArray(body.items)
        ? body.items
        : [];*/

    if (!items.length) {
      return NextResponse.json(
        {
          success: false,
          message: "Cart is empty",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const validatedItems = [];

    let subtotal = 0;

    for (const item of items) {
      if (
        !ObjectId.isValid(
          item.productId
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid product",
          },
          { status: 400 }
        );
      }

      const quantity = Number(
        item.quantity
      );

      if (
        !Number.isInteger(
          quantity
        ) ||
        quantity < 1
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid quantity",
          },
          { status: 400 }
        );
      }

      const product =
        await db
          .collection("products")
          .findOne({
            _id: new ObjectId(
              item.productId
            ),

            status: "active",
          });

      if (!product) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Product is no longer available",
          },
          { status: 400 }
        );
      }

      let price = product.price;

      let variant = null;

      if (item.variantId) {
        if (
          !ObjectId.isValid(
            item.variantId
          )
        ) {
          return NextResponse.json(
            {
              success: false,
              message:
                "Invalid variant",
            },
            { status: 400 }
          );
        }

        variant =
          product.variants?.find(
            (v: any) =>
              v._id?.toString() ===
              item.variantId
          );

        if (!variant) {
          return NextResponse.json(
            {
              success: false,
              message:
                "Variant is no longer available",
            },
            { status: 400 }
          );
        }

        /*
         * Use CURRENT database price.
         */
        price = variant.price ?? product.price;

        /*
         * Verify CURRENT inventory.
         */
        const stock = variant.inventory ?? 0;

        if (quantity > stock) {
          return NextResponse.json(
            {
              success: false,

              message: `${product.name} does not have enough stock`,
            },
            { status: 400 }
          );
        }
      }

      const total =
        price * quantity;

      subtotal += total;

      validatedItems.push({
        productId:
          product._id,

        variantId: variant
          ? new ObjectId(
              item.variantId!
            )
          : null,

        name: product.name,

        sku:
          variant?.sku ??
          product.sku ??
          null,

        image:
          product.images?.[0] ??
          null,

        quantity,

        price,

        total,

        variantOptions:
          variant?.options ?? {},
      });
    }

    /*
     * Shipping.
     *
     * Replace this with your
     * actual shipping calculation later.
     */
    const shipping =
      subtotal >= 100
        ? 0
        : 5;

    /*
     * Tax.
     *
     * Replace with your actual
     * tax rules later.
     */
    const tax =
      subtotal * 0.1;

    const discount = 0;

    const total =
      subtotal -
      discount +
      shipping +
      tax;

    return NextResponse.json({
      success: true,

      items: validatedItems,

      pricing: {
        subtotal:
          Number(
            subtotal.toFixed(2)
          ),

        discount,

        shipping,

        tax: Number(
          tax.toFixed(2)
        ),

        total: Number(
          total.toFixed(2)
        ),

        currency: "USD",
      },
    });
  } catch (error) {
    console.error(
      "Checkout validation error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to validate checkout",
      },
      { status: 500 }
    );
  }
}