import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

const ALLOWED_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export async function GET(
  request: Request
) {
  try {
    const session = await auth();

    if (
      !session?.user ||
      session.user.role !== "admin"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Forbidden",
        },
        { status: 403 }
      );
    }

    const { searchParams } =
      new URL(request.url);

    const page = Math.max(
      1,
      Number(
        searchParams.get("page") || 1
      )
    );

    const limit = Math.min(
      50,
      Math.max(
        1,
        Number(
          searchParams.get("limit") ||
            20
        )
      )
    );

    const search =
      searchParams.get("search")?.trim();

    const status =
      searchParams.get("status");

    const paymentStatus =
      searchParams.get(
        "paymentStatus"
      );

    const db =
      await getDatabase();

    const filter: Record<
      string,
      unknown
    > = {};

    if (search) {
      filter.$or = [
        {
          orderNumber: {
            $regex: search,
            $options: "i",
          },
        },
        {
          "contact.email": {
            $regex: search,
            $options: "i",
          },
        },
        {
          "contact.firstName": {
            $regex: search,
            $options: "i",
          },
        },
        {
          "contact.lastName": {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    if (
      status &&
      ALLOWED_STATUSES.includes(status)
    ) {
      filter.status = status;
    }

    if (paymentStatus) {
      filter[
        "payment.status"
      ] = paymentStatus;
    }

    const skip =
      (page - 1) * limit;

    const [
      orders,
      total,
    ] = await Promise.all([
      db
        .collection("orders")
        .find(filter)
        .project({
          orderNumber: 1,
          contact: 1,
          status: 1,
          payment: 1,
          pricing: 1,
          items: 1,
          createdAt: 1,
          updatedAt: 1,
        })
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit)
        .toArray(),

      db
        .collection("orders")
        .countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,

      orders,

      pagination: {
        page,
        limit,
        total,

        totalPages:
          Math.ceil(
            total / limit
          ),
      },
    });
  } catch (error) {
    console.error(
      "Admin orders error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to load orders",
      },
      { status: 500 }
    );
  }
}