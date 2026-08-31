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

    const wishlist =
      await db
        .collection("wishlists")
        .findOne({
          userId: new ObjectId(
            session.user.id
          ),
        });

    return NextResponse.json({
      success: true,
      wishlist: wishlist || {
        productIds: [],
      },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to fetch wishlist",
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

    const { productId } =
      await request.json();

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

    const productObjectId =
      new ObjectId(productId);

    const wishlist =
      await db
        .collection("wishlists")
        .findOne({
          userId,
        });

    if (!wishlist) {
      await db
        .collection("wishlists")
        .insertOne({
          userId,

          productIds: [
            productObjectId,
          ],

          createdAt: new Date(),
          updatedAt: new Date(),
        });

      return NextResponse.json({
        success: true,
        wishlisted: true,
      });
    }

    const exists =
      wishlist.productIds.some(
        (id: ObjectId) =>
          id.toString() === productId
      );

    if (exists) {
      await db
        .collection("wishlists")
        .updateOne(
          {
            _id: wishlist._id,
          },
          {
            $pull: {
              productIds:
                productObjectId,
            } as any,

            $set: {
              updatedAt: new Date(),
            },
          }
        );
    } else {
      await db
        .collection("wishlists")
        .updateOne(
          {
            _id: wishlist._id,
          },
          {
            $addToSet: {
              productIds:
                productObjectId,
            },

            $set: {
              updatedAt: new Date(),
            },
          }
        );
    }

    return NextResponse.json({
      success: true,
      wishlisted: !exists,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to update wishlist",
      },
      { status: 500 }
    );
  }
}

