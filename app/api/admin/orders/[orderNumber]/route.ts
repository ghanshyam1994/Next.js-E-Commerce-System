import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";

const STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

interface RouteProps {
  params: Promise<{
    orderNumber: string;
  }>;
}

/**
 * GET SINGLE ORDER
 *
 * GET:
 * /api/admin/orders/ORD-20260827-926275
 */
export async function GET(
  request: Request,
  { params }: RouteProps
) {
  try {
    /*
     * Check admin authentication
     */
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
        {
          status: 403,
        }
      );
    }

    /*
     * Get order number
     */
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

    /*
     * Database
     */
    const db =
      await getDatabase();

    /*
     * Find order
     */
    const order =
      await db
        .collection("orders")
        .findOne({
          orderNumber,
        });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * Get payment transactions
     *
     * order._id is already ObjectId,
     * so don't convert it to string.
     */
    const transactions =
      await db
        .collection(
          "paymentTransactions"
        )
        .find({
          orderId: order._id,
        })
        .sort({
          createdAt: -1,
        })
        .toArray();

    /*
     * Return order
     */
    return NextResponse.json({
      success: true,

      order,

      transactions,
    });
  } catch (error) {
    console.error(
      "Get admin order error:",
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

/**
 * UPDATE ORDER STATUS
 *
 * PATCH:
 * /api/admin/orders/ORD-20260827-926275
 */
export async function PATCH(
  request: Request,
  { params }: RouteProps
) {
  try {
    /*
     * Check admin authentication
     */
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
        {
          status: 403,
        }
      );
    }

    /*
     * Get order number
     */
    const { orderNumber } =
      await params;

    /*
     * Request body
     */
    const body =
      await request.json();

    const newStatus =
      body.status;

    /*
     * Validate status
     */
    if (
      typeof newStatus !==
        "string" ||
      !STATUSES.includes(
        newStatus
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid order status",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Database
     */
    const db =
      await getDatabase();

    /*
     * Check order exists
     */
    const existingOrder =
      await db
        .collection("orders")
        .findOne({
          orderNumber,
        });

    if (!existingOrder) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * Update status
     */
    const result =
      await db
        .collection("orders")
        .updateOne(
          {
            _id: existingOrder._id,
          },
          {
            $set: {
              status: newStatus,

              updatedAt:
                new Date(),
            },
          }
        );

    if (
      result.modifiedCount === 0 &&
      existingOrder.status !==
        newStatus
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Order status was not updated",
        },
        {
          status: 500,
        }
      );
    }

    /*
     * Return updated order
     */
    const updatedOrder =
      await db
        .collection("orders")
        .findOne({
          _id: existingOrder._id,
        });

    return NextResponse.json({
      success: true,

      message:
        "Order status updated",

      order: updatedOrder,
    });
  } catch (error) {
    console.error(
      "Update order status error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to update order",
      },
      {
        status: 500,
      }
    );
  }
}