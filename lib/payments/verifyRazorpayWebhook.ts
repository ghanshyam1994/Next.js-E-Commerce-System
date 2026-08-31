import crypto from "crypto";

export function verifyRazorpayWebhook(
  rawBody: string,
  signature: string
) {
  const secret =
    process.env
      .RAZORPAY_WEBHOOK_SECRET;

  if (!secret) {
    throw new Error(
      "RAZORPAY_WEBHOOK_SECRET is missing"
    );
  }

  const expectedSignature = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  const expected = Buffer.from(expectedSignature, "utf8");

  const received = Buffer.from(signature, "utf8");

  if (expected.length !== received.length) {return false;}

  return crypto.timingSafeEqual(expected, received);
}