import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

export async function GET() {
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

    const db = await getDatabase();

    const cart =
      await db.collection("carts").findOne({
        userId: new ObjectId(
          session.user.id
        ),
      });

    return NextResponse.json({
      success: true,
      cart: cart || {
        items: [],
      },
    });
  } catch (error) {
    console.error(
      "Get cart error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch cart",
      },
      { status: 500 }
    );
  }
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

    const {
      productId,
      variantId,
      quantity,
    } = body;

    if (
      !ObjectId.isValid(productId) ||
      quantity < 1
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid cart item",
        },
        { status: 400 }
      );
    }

    if (
      variantId &&
      !ObjectId.isValid(variantId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid variant",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const userId = new ObjectId(
      session.user.id
    );

    const cart =
      await db.collection("carts").findOne({
        userId,
      });

    const item = {
      productId: new ObjectId(productId),

      variantId: variantId
        ? new ObjectId(variantId)
        : null,

      quantity,
    };

    if (!cart) {
      await db.collection("carts").insertOne({
        userId,

        items: [item],

        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } else {
      const existingIndex =
        cart.items.findIndex(
          (cartItem: any) =>
            cartItem.productId.toString() ===
              productId &&
            (cartItem.variantId
              ? cartItem.variantId.toString()
              : null) ===
              (variantId || null)
        );

      if (existingIndex >= 0) {
        cart.items[
          existingIndex
        ].quantity = quantity;
      } else {
        cart.items.push(item);
      }

      await db
        .collection("carts")
        .updateOne(
          {
            _id: cart._id,
          },
          {
            $set: {
              items: cart.items,
              updatedAt: new Date(),
            },
          }
        );
    }

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "Update cart error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update cart",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const { searchParams } =
      new URL(request.url);

    const productId =
      searchParams.get("productId");

    const variantId =
      searchParams.get("variantId");

    if (
      !productId ||
      !ObjectId.isValid(productId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const userId = new ObjectId(
      session.user.id
    );

    const cart =
      await db.collection("carts").findOne({
        userId,
      });

    if (!cart) {
      return NextResponse.json({
        success: true,
      });
    }

    cart.items =
      cart.items.filter(
        (item: any) => {
          const sameProduct =
            item.productId.toString() ===
            productId;

          const sameVariant =
            (item.variantId
              ? item.variantId.toString()
              : null) ===
            (variantId || null);

          return !(
            sameProduct &&
            sameVariant
          );
        }
      );

    await db
      .collection("carts")
      .updateOne(
        {
          _id: cart._id,
        },
        {
          $set: {
            items: cart.items,
            updatedAt: new Date(),
          },
        }
      );

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to remove item",
      },
      { status: 500 }
    );
  }
}