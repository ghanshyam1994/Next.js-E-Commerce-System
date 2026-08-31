import { Resend } from "resend";

const resend = new Resend(
  process.env.RESEND_API_KEY
);

interface SendOrderConfirmationParams {
  to: string;
  orderNumber: string;
  customerName?: string;

  items: Array<{
    name: string;
    sku?: string;
    quantity: number;
    price: number;
    total: number;
    image?: string;
    variantTitle?: string;
  }>;

  subtotal: number;
  shipping: number;
  tax: number;
  total: number;

  currency: string;

  shippingAddress: {
    firstName: string;
    lastName: string;
    address1: string;
    address2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    phone?: string;
  };
}

function money(
  amount: number,
  currency: string
) {
  return new Intl.NumberFormat(
    "en-US",
    {
      style: "currency",
      currency,
    }
  ).format(amount);
}

export async function sendOrderConfirmationEmail(
  data: SendOrderConfirmationParams
) {
  if (!process.env.RESEND_API_KEY) {
    throw new Error(
      "RESEND_API_KEY is not configured"
    );
  }

  if (!process.env.EMAIL_FROM) {
    throw new Error(
      "EMAIL_FROM is not configured"
    );
  }

  const itemsHtml = data.items
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #eee;">
            <strong>${escapeHtml(item.name)}</strong>
            ${
              item.variantTitle
                ? `<br><span style="color:#777;font-size:13px;">
                    ${escapeHtml(item.variantTitle)}
                  </span>`
                : ""
            }
            ${
              item.sku
                ? `<br><span style="color:#999;font-size:12px;">
                    SKU: ${escapeHtml(item.sku)}
                  </span>`
                : ""
            }
          </td>

          <td style="padding:12px 0;border-bottom:1px solid #eee;text-align:center;">
            ${item.quantity}
          </td>

          <td style="padding:12px 0;border-bottom:1px solid #eee;text-align:right;">
            ${money(
              item.total,
              data.currency
            )}
          </td>
        </tr>
      `
    )
    .join("");

  const addressHtml = `
    ${escapeHtml(
      data.shippingAddress.firstName
    )}
    ${escapeHtml(
      data.shippingAddress.lastName
    )}<br>

    ${escapeHtml(
      data.shippingAddress.address1
    )}

    ${
      data.shippingAddress.address2
        ? `<br>${escapeHtml(
            data.shippingAddress.address2
          )}`
        : ""
    }

    <br>

    ${escapeHtml(
      data.shippingAddress.city
    )}

    ${
      data.shippingAddress.state
        ? `, ${escapeHtml(
            data.shippingAddress.state
          )}`
        : ""
    }

    <br>

    ${escapeHtml(
      data.shippingAddress.postalCode
    )}

    <br>

    ${escapeHtml(
      data.shippingAddress.country
    )}

    ${
      data.shippingAddress.phone
        ? `<br>${escapeHtml(
            data.shippingAddress.phone
          )}`
        : ""
    }
  `;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />

  <title>
    Order ${escapeHtml(
      data.orderNumber
    )}
  </title>
</head>

<body
  style="
    margin:0;
    padding:0;
    background:#f5f5f5;
    font-family:Arial,Helvetica,sans-serif;
    color:#111;
  "
>

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  style="padding:40px 15px;"
>
<tr>
<td align="center">

<table
  width="600"
  cellpadding="0"
  cellspacing="0"
  style="
    max-width:600px;
    width:100%;
    background:#fff;
    border-radius:16px;
    overflow:hidden;
  "
>

<!-- Header -->

<tr>
<td
  style="
    padding:30px;
    text-align:center;
    background:#111;
    color:#fff;
  "
>
  <h1
    style="
      margin:0;
      font-size:26px;
    "
  >
    Order Confirmed
  </h1>

  <p
    style="
      margin:8px 0 0;
      color:#ccc;
    "
  >
    Thank you for your purchase!
  </p>
</td>
</tr>

<!-- Content -->

<tr>
<td style="padding:30px;">

<p>
  Hi
  <strong>
    ${escapeHtml(
      data.customerName ||
        data.shippingAddress.firstName
    )}
  </strong>,
</p>

<p style="color:#555;">
  Your order has been successfully
  confirmed.
</p>

<div
  style="
    margin:25px 0;
    padding:15px;
    background:#f7f7f7;
    border-radius:10px;
  "
>
  <strong>Order #${escapeHtml(
    data.orderNumber
  )}</strong>
</div>

<!-- Items -->

<h2
  style="
    font-size:18px;
    margin-bottom:10px;
  "
>
  Order Items
</h2>

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
>
<thead>
<tr>
<th
  align="left"
  style="
    padding:10px 0;
    border-bottom:2px solid #111;
  "
>
  Product
</th>

<th
  align="center"
  style="
    padding:10px 0;
    border-bottom:2px solid #111;
  "
>
  Qty
</th>

<th
  align="right"
  style="
    padding:10px 0;
    border-bottom:2px solid #111;
  "
>
  Total
</th>
</tr>
</thead>

<tbody>
${itemsHtml}
</tbody>
</table>

<!-- Totals -->

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  style="margin-top:20px;"
>

<tr>
<td style="padding:6px 0;">
  Subtotal
</td>

<td
  align="right"
  style="padding:6px 0;"
>
  ${money(
    data.subtotal,
    data.currency
  )}
</td>
</tr>

<tr>
<td style="padding:6px 0;">
  Shipping
</td>

<td
  align="right"
  style="padding:6px 0;"
>
  ${money(
    data.shipping,
    data.currency
  )}
</td>
</tr>

<tr>
<td style="padding:6px 0;">
  Tax
</td>

<td
  align="right"
  style="padding:6px 0;"
>
  ${money(
    data.tax,
    data.currency
  )}
</td>
</tr>

<tr>
<td
  style="
    padding:15px 0 0;
    border-top:2px solid #111;
    font-size:18px;
    font-weight:bold;
  "
>
  Total
</td>

<td
  align="right"
  style="
    padding:15px 0 0;
    border-top:2px solid #111;
    font-size:18px;
    font-weight:bold;
  "
>
  ${money(
    data.total,
    data.currency
  )}
</td>
</tr>

</table>

<!-- Shipping -->

<h2
  style="
    font-size:18px;
    margin-top:35px;
  "
>
  Shipping Address
</h2>

<div
  style="
    color:#555;
    line-height:1.7;
  "
>
  ${addressHtml}
</div>

<p
  style="
    margin-top:35px;
    color:#777;
    font-size:13px;
  "
>
  We'll send you another email when
  your order ships.
</p>

</td>
</tr>

<!-- Footer -->

<tr>
<td
  style="
    padding:25px 30px;
    background:#f7f7f7;
    text-align:center;
    color:#888;
    font-size:12px;
  "
>
  Thank you for shopping with us.
</td>
</tr>

</table>

</td>
</tr>
</table>

</body>
</html>
`;

  const result = await resend.emails.send(
    {
      from: process.env.EMAIL_FROM,
      to: data.to,
      subject:
        `Order ${data.orderNumber} confirmed`,
      html,
    }
  );

  return result;
}

function escapeHtml(
  value: string
) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}