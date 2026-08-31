import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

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

    const productIds: string[] =
      Array.isArray(body.productIds)
        ? body.productIds
        : [];

    const validIds =
      productIds
        .filter((id) =>
          ObjectId.isValid(id)
        )
        .map(
          (id) => new ObjectId(id)
        );

    const db = await getDatabase();

    const userId = new ObjectId(
      session.user.id
    );

    const existing =
      await db
        .collection("wishlists")
        .findOne({
          userId,
        });

    if (!existing) {
      await db
        .collection("wishlists")
        .insertOne({
          userId,

          productIds: validIds,

          createdAt: new Date(),

          updatedAt: new Date(),
        });
    } else {
      await db
        .collection("wishlists")
        .updateOne(
          {
            _id: existing._id,
          },
          {
            $addToSet: {
              productIds: {
                $each: validIds,
              },
            },

            $set: {
              updatedAt:
                new Date(),
            },
          }
        );
    }

    return NextResponse.json({
      success: true,
      message:
        "Wishlist synchronized",
    });
  } catch (error) {
    console.error(
      "Wishlist sync error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to synchronize wishlist",
      },
      { status: 500 }
    );
  }
}