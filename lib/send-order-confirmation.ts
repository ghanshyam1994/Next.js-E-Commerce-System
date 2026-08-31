import { getDatabase,} from "@/lib/db";
import { sendOrderConfirmationEmail,} from "@/lib/email";
import { ObjectId } from "mongodb";

export async function sendConfirmationEmail(
  orderId: string
) {
  const db = await getDatabase();

  const order = await db.collection("orders").findOne({
        _id: new ObjectId(orderId),
      });

  if (!order) {
    throw new Error(
      "Order not found"
    );
  }

  if (
    order.confirmationEmail?.sent
  ) {
    return {
      skipped: true,
      reason:
        "Email already sent",
    };
  }

  const result =
    await sendOrderConfirmationEmail({
      to: order.contact.email,

      customerName:
        order.contact.firstName,

      orderNumber:
        order.orderNumber,

      items:
        order.items.map(
          (item: any) => ({
            name: item.name,

            sku: item.sku,

            quantity:
              item.quantity,

            price:
              item.price,

            total:
              item.total,

            image:
              item.image,

            variantTitle:
              item.variantTitle,
          })
        ),

      subtotal:
        order.pricing.subtotal,

      shipping:
        order.pricing.shipping,

      tax:
        order.pricing.tax,

      total:
        order.pricing.total,

      currency:
        order.pricing.currency,

      shippingAddress:
        order.shippingAddress,
    });

  const messageId =
    "data" in result
      ? result.data?.id ?? null
      : null;

  await db
    .collection("orders")
    .updateOne(
      {
        _id: order._id,

        "confirmationEmail.sent": {
          $ne: true,
        },
      },
      {
        $set: {
          "confirmationEmail.sent":
            true,

          "confirmationEmail.sentAt":
            new Date(),

          "confirmationEmail.messageId":
            messageId,

          updatedAt:
            new Date(),
        },
      }
    );

  return {
    skipped: false,
    messageId,
  };
}