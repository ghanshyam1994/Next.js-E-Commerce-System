import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { ObjectId } from "mongodb";

interface RouteProps {
  params: Promise<{
    orderNumber: string;
  }>;
}

export async function GET(
  request: Request,
  { params }: RouteProps
) {
    console.log( "🔥 CUSTOMER ORDER API HIT" );

  try {
    const session =  await auth();

    /*
     * Must be logged in
     */
    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Authentication required",
        },
        {
          status: 401,
        }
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
        {
          status: 400,
        }
      );
    }

    const db = await getDatabase();

    /*
     * IMPORTANT:
     *
     * Find the order by BOTH:
     *
     * orderNumber
     * +
     * userId
     *
     * This prevents customer A
     * from opening customer B's order.
     */

    const order =
      await db
        .collection("orders")
        .findOne({
          orderNumber,
          userId: new ObjectId(session.user.id),
        });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Order not found",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * Don't expose internal
     * payment transaction data
     * to customers.
     */

    return NextResponse.json({
      success: true,

      order,
    });
  } catch (error) {
    console.error(
      "Get customer order:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to load order",
      },
      {
        status: 500,
      }
    );
  }
}