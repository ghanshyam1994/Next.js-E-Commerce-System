import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { razorpay } from "@/lib/payments/razorpay";
import { stripe } from "@/lib/payments/stripe";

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

    const body =
      await request.json();

    const {
      orderNumber,
      provider,
    } = body;

    if (
      !orderNumber ||
      !["razorpay", "stripe"].includes(
        provider
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid payment request",
        },
        { status: 400 }
      );
    }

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

    const db = await getDatabase();

    const userId = new ObjectId(
      session.user.id
    );

    /*
     * IMPORTANT:
     * User can only create payment
     * for their own order.
     */
    const order =
      await db
        .collection("orders")
        .findOne({
          orderNumber,
          userId,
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

    /*
     * Don't create another payment
     * for an already-paid order.
     */
    if (
      order.payment?.status ===
      "paid"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This order has already been paid.",
        },
        { status: 400 }
      );
    }

    const amount = Number(order.pricing.total);

    if (
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid order amount",
        },
        { status: 400 }
      );
    }

    /*
     * RAZORPAY
     */
    if (
      provider === "razorpay"
    ) {
      /*
       * Razorpay amount is
       * in the smallest currency unit.
       *
       * INR 100 = 10000 paise.
       */
      const amountInPaise = Math.round(amount * 100);

      const razorpayOrder =
        await razorpay.orders.create({
          amount: amountInPaise,
          currency: order.pricing.currency || "INR",
          receipt: order.orderNumber,
          notes: {
            orderNumber: order.orderNumber,
            userId: session.user.id,
          },
        });

      await db
        .collection("orders")
        .updateOne(
          {
            _id: order._id,
          },
          {
            $set: {
              "payment.provider": "razorpay",
              "payment.status": "pending",
              "payment.sessionId": razorpayOrder.id,
              updatedAt: new Date(),
            },
          }
        );

      return NextResponse.json({
        success: true,
        provider: "razorpay",
        payment: {
          orderId: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        },
      });
    }

    /*
     * STRIPE
     */
    if (
      provider === "stripe"
    ) {
      /*
       * Stripe Checkout expects
       * amount in smallest currency unit.
       */
      const amountInMinorUnit = Math.round(amount * 100);

      const checkoutSession =
        await stripe.checkout.sessions.create(
          {
            mode: "payment",

            line_items: [
              {
                price_data: {
                  currency:
                    (
                      order
                        .pricing
                        .currency ||
                      "USD"
                    ).toLowerCase(),

                  product_data: {
                    name: `Order ${order.orderNumber}`,
                  },

                  unit_amount: amountInMinorUnit,
                },

                quantity: 1,
              },
            ],

            customer_email: order.customerEmail,

            metadata: {
              orderNumber:
                order.orderNumber,

              userId:
                session.user.id,
            },

            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?order=${order.orderNumber}`,

            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout?order=${order.orderNumber}`,
          }
        );

      await db
        .collection("orders")
        .updateOne(
          {
            _id: order._id,
          },
          {
            $set: {
              "payment.provider":
                "stripe",

              "payment.status":
                "pending",

              "payment.sessionId":
                checkoutSession.id,

              updatedAt:
                new Date(),
            },
          }
        );

      return NextResponse.json({
        success: true,

        provider: "stripe",

        payment: {
          sessionId:
            checkoutSession.id,

          url:
            checkoutSession.url,
        },
      });
    }

    return NextResponse.json(
      {
        success: false,
        message:
          "Unsupported payment provider",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error(
      "Payment creation error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to create payment",
      },
      { status: 500 }
    );
  }
}