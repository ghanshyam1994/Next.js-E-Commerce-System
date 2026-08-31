import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

interface SyncCartItem {
  productId: string;
  variantId?: string | null;
  quantity: number;
}

export async function POST(request: Request) {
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

    const items: SyncCartItem[] =
      Array.isArray(body.items)
        ? body.items
        : [];

    if (!items.length) {
      return NextResponse.json({
        success: true,
        message: "No cart items to sync",
      });
    }

    const db = await getDatabase();

    const userId = new ObjectId(
      session.user.id
    );

    /*
     * Validate all items before saving.
     */
    const validatedItems = [];

    for (const item of items) {
      if (
        !item.productId ||
        !ObjectId.isValid(item.productId)
      ) {
        continue;
      }

      const quantity = Number(
        item.quantity
      );

      if (
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        continue;
      }

      /*
       * Check product.
       */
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
        continue;
      }

      /*
       * Validate variant if provided.
       */
      let variantId:
        | ObjectId
        | null = null;

      if (item.variantId) {
        if (
          !ObjectId.isValid(
            item.variantId
          )
        ) {
          continue;
        }

        variantId = new ObjectId(
          item.variantId
        );

        /*
         * Assuming your variants are
         * stored inside product.variants.
         *
         * We will adjust this query if
         * your finalized variant structure
         * uses a separate collection.
         */
        const variantExists =
          product.variants?.some(
            (variant: any) =>
              variant._id?.toString() ===
              item.variantId
          );

        if (!variantExists) {
          continue;
        }
      }

      validatedItems.push({
        productId: new ObjectId(
          item.productId
        ),

        variantId,

        quantity,
      });
    }

    if (!validatedItems.length) {
      return NextResponse.json({
        success: true,
        items: [],
      });
    }

    /*
     * Get existing MongoDB cart.
     */
    const carts =
      db.collection("carts");

    const existingCart =
      await carts.findOne({
        userId,
      });

    if (!existingCart) {
      await carts.insertOne({
        userId,

        items: validatedItems,

        createdAt: new Date(),

        updatedAt: new Date(),
      });
    } else {
      const mergedItems = [
        ...(existingCart.items || []),
      ];

      /*
       * Merge guest cart with
       * existing account cart.
       */
      for (const newItem of validatedItems) {
        const existingIndex =
          mergedItems.findIndex(
            (existing: any) => {
              const sameProduct =
                existing.productId.toString() ===
                newItem.productId.toString();

              const existingVariant =
                existing.variantId
                  ? existing.variantId.toString()
                  : null;

              const newVariant =
                newItem.variantId
                  ? newItem.variantId.toString()
                  : null;

              return (
                sameProduct &&
                existingVariant ===
                  newVariant
              );
            }
          );

        if (existingIndex === -1) {
          mergedItems.push(newItem);
        } else {
          mergedItems[
            existingIndex
          ].quantity +=
            newItem.quantity;
        }
      }

      await carts.updateOne(
        {
          _id: existingCart._id,
        },
        {
          $set: {
            items: mergedItems,

            updatedAt: new Date(),
          },
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Cart synchronized",
    });
  } catch (error) {
    console.error(
      "Cart sync error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to synchronize cart",
      },
      { status: 500 }
    );
  }
}