import { NextResponse, } from "next/server";
import Stripe from "stripe";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { client,  getDatabase, } from "@/lib/db";
import { stripe } from "@/lib/payments/stripe";
import { verifyRazorpayWebhook } from "@/lib/payments/verifyRazorpayWebhook";
import { sendConfirmationEmail } from "@/lib/send-order-confirmation";

export const runtime = "nodejs";

export async function POST(
  request: Request
) {
  const provider =
    request.headers.get(
      "x-payment-provider"
    );

  /*
   * If using Stripe webhook URL:
   *
   * /api/payments/webhook?provider=stripe
   *
   * If using Razorpay:
   *
   * /api/payments/webhook?provider=razorpay
   */
  const url = new URL(
    request.url
  );

  const queryProvider =
    url.searchParams.get(
      "provider"
    );

  const paymentProvider =
    queryProvider ||
    provider;

  if (
    paymentProvider !==
      "stripe" &&
    paymentProvider !==
      "razorpay"
  ) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Invalid payment provider",
      },
      {
        status: 400,
      }
    );
  }

  const rawBody =
    await request.text();

  try {
    if (
      paymentProvider ===
      "stripe"
    ) {
      return await handleStripeWebhook(
        rawBody,
        request
      );
    }

    return await handleRazorpayWebhook(
      rawBody,
      request
    );
  } catch (error) {
    console.error(
      "Webhook error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Webhook processing failed",
      },
      {
        status: 500,
      }
    );
  }
}

async function handleStripeWebhook(
  rawBody: string,
  request: Request
) {
  const signature =
    request.headers.get(
      "stripe-signature"
    );

  if (!signature) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Missing Stripe signature",
      },
      {
        status: 400,
      }
    );
  }

  const webhookSecret =
    process.env
      .STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    throw new Error(
      "STRIPE_WEBHOOK_SECRET is missing"
    );
  }

  let event: Stripe.Event;

  try {
    event =
      stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret
      );
  } catch (error) {
    console.error(
      "Invalid Stripe webhook:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Invalid webhook signature",
      },
      {
        status: 400,
      }
    );
  }

  /*
   * Only process successful
   * Checkout payments here.
   */
  if (
    event.type !==
    "checkout.session.completed"
  ) {
    return NextResponse.json({
      success: true,
      ignored: true,
    });
  }

  const session =
    event.data
      .object as Stripe.Checkout.Session;

  const orderNumber =
    session.metadata
      ?.orderNumber;

  if (!orderNumber) {
    console.error(
      "Stripe event missing orderNumber"
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Order number missing",
      },
      {
        status: 400,
      }
    );
  }

  const transactionId =
    typeof session.payment_intent ===
    "string"
      ? session.payment_intent
      : null;

  const amount =
    (session.amount_total ?? 0) /
    100;

  const currency =
    (
      session.currency ||
      "usd"
    ).toUpperCase();

  const result = await processSuccessfulPayment({
    provider: "stripe",

    eventId: event.id,

    orderNumber,

    transactionId,

    sessionId: session.id,

    amount,

    currency,

    rawEvent: event,
  });

  if (result.order) {
    await sendConfirmationEmail(
        result.order
    );
  }

  return NextResponse.json({
    success: true,
    processed: result.processed,
  });
}

async function handleRazorpayWebhook(
  rawBody: string,
  request: Request
) {
  const signature =
    request.headers.get(
      "x-razorpay-signature"
    );

  if (!signature) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Missing Razorpay signature",
      },
      {
        status: 400,
      }
    );
  }

  const valid =
    verifyRazorpayWebhook(
      rawBody,
      signature
    );

  if (!valid) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Invalid Razorpay signature",
      },
      {
        status: 400,
      }
    );
  }

  const event =
    JSON.parse(rawBody);

  /*
   * We only want successful
   * payment events.
   */
  if (
    event.event !==
    "payment.captured"
  ) {
    return NextResponse.json({
      success: true,
      ignored: true,
    });
  }

  const payment =
    event.payload?.payment
      ?.entity;

  if (!payment) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Payment data missing",
      },
      {
        status: 400,
      }
    );
  }

  const orderNumber =
    payment.notes?.orderNumber;

  if (!orderNumber) {
    console.error(
      "Razorpay payment missing orderNumber"
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Order number missing",
      },
      {
        status: 400,
      }
    );
  }

  const result = await processSuccessfulPayment({
    provider: "razorpay",

    eventId:
      `razorpay_${payment.id}`,

    orderNumber,

    transactionId:
      payment.id,

    sessionId:
      payment.order_id ?? null,

    amount:
      Number(payment.amount) /
      100,

    currency:
      payment.currency,

    rawEvent: event,
  });

  if (result.order) {
    await sendConfirmationEmail(
        result.order
    );
  }

  return NextResponse.json({
    success: true,
    processed: result.processed,
  });
}

interface SuccessfulPaymentData {
  provider:
    | "stripe"
    | "razorpay";

  eventId: string;

  orderNumber: string;

  transactionId:
    | string
    | null;

  sessionId:
    | string
    | null;

  amount: number;

  currency: string;

  rawEvent: unknown;
}

async function processSuccessfulPayment(
  data: SuccessfulPaymentData
) {
  const db = await getDatabase();

  const session = client.startSession();

  let processedOrder: any = null;
  let wasProcessed = false;

  try {
    await session.withTransaction(
      async () => {
        /*
         * Idempotency check
         */
        const existing =
          await db
            .collection("paymentTransactions")
            .findOne(
              {
                provider: data.provider,
                eventId: data.eventId,
              },
              {
                session,
              }
            );

        if (existing) {
          /*
           * Already processed.
           * Don't deduct inventory again.
           */
          processedOrder =
            await db
              .collection("orders")
              .findOne(
                {
                  _id: existing.orderId,
                },
                {
                  session,
                }
              );

          return;
        }

        /*
         * Find order
         */
        const order =
          await db
            .collection("orders")
            .findOne(
              {
                orderNumber:
                  data.orderNumber,
              },
              {
                session,
              }
            );

        if (!order) {
          throw new Error(
            `Order ${data.orderNumber} not found`
          );
        }

        /*
         * If already paid, don't
         * deduct inventory again.
         */
        if (
          order.payment?.status ===
          "paid"
        ) {
          await db
            .collection(
              "paymentTransactions"
            )
            .insertOne(
              {
                provider:
                  data.provider,

                eventId:
                  data.eventId,

                orderId:
                  order._id,

                orderNumber:
                  data.orderNumber,

                transactionId:
                  data.transactionId,

                sessionId:
                  data.sessionId,

                status:
                  "success",

                amount:
                  data.amount,

                currency:
                  data.currency,

                rawEvent:
                  data.rawEvent,

                createdAt:
                  new Date(),

                processedAt:
                  new Date(),
              },
              {
                session,
              }
            );

          processedOrder =
            order;

          wasProcessed = true;

          return;
        }

        /*
         * Verify currency
         */
        const orderCurrency =
          String(
            order.pricing?.currency ||
              ""
          ).toUpperCase();

        const paymentCurrency =
          String(
            data.currency || ""
          ).toUpperCase();

        if (
          orderCurrency !==
          paymentCurrency
        ) {
          throw new Error(
            `Payment currency mismatch for ${data.orderNumber}`
          );
        }

        /*
         * Verify payment amount
         */
        const orderTotal =
          Number(
            order.pricing?.total
          );

        if (
          Math.abs(
            orderTotal -
              data.amount
          ) > 0.01
        ) {
          throw new Error(
            `Payment amount mismatch for ${data.orderNumber}`
          );
        }

        /*
         * Inventory deduction
         */
        for (const item of
          order.items ?? []) {
          await deductInventory(
            db,
            session,
            item
          );
        }

        /*
         * Mark payment as paid
         */
        await db
          .collection("orders")
          .updateOne(
            {
              _id: order._id,

              "payment.status": {
                $ne: "paid",
              },
            },
            {
              $set: {
                "payment.provider":
                  data.provider,

                "payment.status":
                  "paid",

                "payment.transactionId":
                  data.transactionId,

                "payment.sessionId":
                  data.sessionId,

                "payment.paidAt":
                  new Date(),

                status:
                  "confirmed",

                updatedAt:
                  new Date(),
              },
            },
            {
              session,
            }
          );

        /*
         * Save payment transaction
         */
        await db
          .collection(
            "paymentTransactions"
          )
          .insertOne(
            {
              provider:
                data.provider,

              eventId:
                data.eventId,

              orderId:
                order._id,

              orderNumber:
                data.orderNumber,

              transactionId:
                data.transactionId,

              sessionId:
                data.sessionId,

              status:
                "success",

              amount:
                data.amount,

              currency:
                data.currency,

              rawEvent:
                data.rawEvent,

              createdAt:
                new Date(),

              processedAt:
                new Date(),
            },
            {
              session,
            }
          );

        /*
         * Clear purchased cart items
         */
        await clearPurchasedCartItems(
          db,
          session,
          order
        );

        /*
         * Store order for email
         */
        processedOrder = {
          ...order,

          payment: {
            ...(order.payment || {}),

            provider:
              data.provider,

            status: "paid",

            transactionId:
              data.transactionId,

            sessionId:
              data.sessionId,

            paidAt:
              new Date(),
          },

          status:
            "confirmed",
        };

        wasProcessed = true;
      }
    );

    return {
      success: true,

      processed: wasProcessed,

      order: processedOrder,
    };
  } finally {
    await session.endSession();
  }
}

async function deductInventory(
  db: any,
  session: any,
  item: any
) {
  if (
    !item.productId ||
    !item.variantId
  ) {
    throw new Error(
      "Order item is missing product/variant ID"
    );
  }

  const productId =
    new ObjectId(
      item.productId
    );

  const variantId =
    new ObjectId(
      item.variantId
    );

  const quantity =
    Number(item.quantity);

  if (
    !Number.isInteger(quantity) ||
    quantity <= 0
  ) {
    throw new Error(
      "Invalid order quantity"
    );
  }

  /*
   * Atomic stock check + decrement.
   */
  const result =
    await db
      .collection("products")
      .updateOne(
        {
          _id: productId,

          variants: {
            $elemMatch: {
              _id: variantId,

              "inventory.quantity": {
                $gte: quantity,
              },
            },
          },
        },
        {
          $inc: {
            "variants.$.inventory.quantity":
              -quantity,
          },

          $set: {
            updatedAt:
              new Date(),
          },
        },
        {
          session,
        }
      );

  if (
    result.modifiedCount !== 1
  ) {
    throw new Error(
      `Insufficient inventory for ${item.sku || item.name}`
    );
  }
}

async function clearPurchasedCartItems(
  db: any,
  session: any,
  order: any
) {
  if (!order.userId) {
    return;
  }

  /*
   * If your cart stores items like:
   *
   * {
   *   productId,
   *   variantId,
   *   quantity
   * }
   *
   * remove only the purchased
   * products/variants.
   */

  const purchasedKeys =
    (order.items ?? []).map(
      (item: any) => ({
        productId:
          item.productId?.toString(),

        variantId:
          item.variantId?.toString(),
      })
    );

  if (!purchasedKeys.length) {
    return;
  }

  const cart =
    await db
      .collection("carts")
      .findOne(
        {
          userId:
            order.userId,
        },
        {
          session,
        }
      );

  if (!cart?.items?.length) {
    return;
  }

  const remainingItems =
    cart.items.filter(
      (cartItem: any) => {
        const found =
          purchasedKeys.some(
            (p: any) =>
              p.productId ===
                cartItem.productId?.toString() &&
              p.variantId ===
                cartItem.variantId?.toString()
          );

        return !found;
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
          items: remainingItems,

          updatedAt:
            new Date(),
        },
      },
      {
        session,
      }
    );
}