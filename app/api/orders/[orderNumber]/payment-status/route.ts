import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

interface RouteProps {
  params: Promise<{
    orderNumber: string;
  }>;
}

export async function GET(
  request: Request,
  { params }: RouteProps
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

    if (!ObjectId.isValid(session.user.id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user",
        },
        { status: 400 }
      );
    }

    const { orderNumber } =
      await params;

    if (!orderNumber) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Order number is required",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const order =
      await db.collection("orders").findOne({
        orderNumber,

        userId: new ObjectId(
          session.user.id
        ),
      });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,

      order: {
        orderNumber:
          order.orderNumber,

        status:
          order.status,

        paymentStatus:
          order.payment?.status ??
          "pending",

        paymentProvider:
          order.payment?.provider ??
          null,

        total:
          order.pricing?.total ?? 0,

        currency:
          order.pricing?.currency ??
          "USD",
      },
    });
  } catch (error) {
    console.error(
      "Payment status error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to check payment status",
      },
      { status: 500 }
    );
  }
}