import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { checkoutRequestSchema } from "@/schemas/checkout";

function generateOrderNumber() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  const random = Math.floor(
    100000 + Math.random() * 900000
  );

  return `ORD-${year}${month}${day}-${random}`;
}

export async function POST(
  request: Request
) {
  try {
    /*
     * 1. Authentication
     */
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

    /*
     * 2. Parse request
     */
    const body = await request.json();

    /*
     * 3. Zod validation
     */
    const validation = checkoutRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid checkout data",

          errors:
            validation.error.flatten()
              .fieldErrors,
        },
        { status: 400 }
      );
    }

    const { items, shippingAddress } = validation.data;

    /*
     * 4. Database
     */
    const db = await getDatabase();

    /*
     * Validate authenticated user ID.
     */
    if (
      !ObjectId.isValid(
        session.user.id
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid user account",
        },
        { status: 400 }
      );
    }

    const userId = new ObjectId(
      session.user.id
    );

    /*
     * 5. Re-check all products,
     * variants, prices and stock.
     *
     * IMPORTANT:
     * Never trust the totals sent
     * by the browser.
     */
    const orderItems = [];

    let subtotal = 0;

    for (const item of items) {
      /*
       * Validate product ID.
       */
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

      const productId =
        new ObjectId(
          item.productId
        );

      /*
       * Get current product.
       */
      const product =
        await db
          .collection("products")
          .findOne({
            _id: productId,
            status: "active",
          });

      if (!product) {
        return NextResponse.json(
          {
            success: false,
            message:
              "One of the products is no longer available.",
          },
          { status: 400 }
        );
      }

      let price =
        Number(product.price) || 0;

      let variant = null;

      /*
       * Variant validation.
       */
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
                "Selected variant is no longer available.",
            },
            { status: 400 }
          );
        }

        /*
         * Use variant price if available.
         */
        price =
          Number(
            variant.price
          ) || price;

        /*
         * Check variant inventory.
         */
        const stock =
          Number(
            variant.inventory
          ) || 0;

        if (
          item.quantity > stock
        ) {
          return NextResponse.json(
            {
              success: false,
              message: `${product.name} does not have enough stock.`,
            },
            { status: 400 }
          );
        }
      } else {
        /*
         * Non-variant product.
         */
        const stock =
          Number(
            product.inventory
          ) || 0;

        if (
          item.quantity > stock
        ) {
          return NextResponse.json(
            {
              success: false,
              message: `${product.name} does not have enough stock.`,
            },
            { status: 400 }
          );
        }
      }

      const total =
        price * item.quantity;

      subtotal += total;

      /*
       * Snapshot product information.
       *
       * This data belongs to the order,
       * not the current product.
       */
      orderItems.push({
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

        quantity:
          item.quantity,

        price,

        total,

        variantOptions:
          variant?.options ?? {},
      });
    }

    /*
     * 6. Calculate pricing
     *
     * Replace these rules later
     * with your actual tax/shipping
     * system.
     */
    const discount = 0;

    const shipping =
      subtotal >= 100
        ? 0
        : 5;

    const tax =
      subtotal * 0.1;

    const total =
      subtotal -
      discount +
      shipping +
      tax;

    /*
     * 7. Create order number.
     */
    let orderNumber =
      generateOrderNumber();

    /*
     * Make sure order number
     * is unique.
     */
    let existingOrder =
      await db
        .collection("orders")
        .findOne({
          orderNumber,
        });

    while (existingOrder) {
      orderNumber =
        generateOrderNumber();

      existingOrder =
        await db
          .collection("orders")
          .findOne({
            orderNumber,
          });
    }

    /*
     * 8. Create order.
     */
    const order = {
      orderNumber,

      userId,

      items: orderItems,

      pricing: {
        subtotal: Number(
          subtotal.toFixed(2)
        ),

        discount: Number(
          discount.toFixed(2)
        ),

        shipping: Number(
          shipping.toFixed(2)
        ),

        tax: Number(
          tax.toFixed(2)
        ),

        total: Number(
          total.toFixed(2)
        ),

        currency: "USD",
      },

      shippingAddress,

      payment: {
        method: "pending",

        status: "pending",

        transactionId: null,

        paidAt: null,
      },

      status: "pending",

      createdAt: new Date(),

      updatedAt: new Date(),
    };

    /*
     * 9. Insert order.
     */
    const result =
      await db
        .collection("orders")
        .insertOne(order);

    /*
     * 10. Return order.
     */
    return NextResponse.json(
      {
        success: true,

        message:
          "Order created successfully",

        order: {
          id: result.insertedId.toString(),

          orderNumber,

          status: "pending",

          paymentStatus:
            "pending",

          total: Number(
            total.toFixed(2)
          ),

          currency: "USD",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Create order error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to create order",
      },
      { status: 500 }
    );
  }
}