import { createHmac, timingSafeEqual } from "node:crypto";

import Razorpay from "razorpay";

import { getServerEnv, requireRazorpayEnv } from "@/config/env";

let razorpayClient: Razorpay | undefined;

function getRazorpayClient() {
  if (razorpayClient) {
    return razorpayClient;
  }

  const { keyId, keySecret } = requireRazorpayEnv();
  razorpayClient = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });

  return razorpayClient;
}

export async function createRazorpayOrder({
  amountPaise,
  currency = "INR",
  receipt,
  notes,
}: {
  amountPaise: number;
  currency?: string;
  receipt: string;
  notes: Record<string, string>;
}) {
  const client = getRazorpayClient();

  return client.orders.create({
    amount: amountPaise,
    currency,
    notes,
    receipt,
  });
}

export function verifyRazorpayCheckoutSignature({
  razorpayOrderId,
  razorpayPaymentId,
  signature,
}: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature: string;
}) {
  const { keySecret } = requireRazorpayEnv();
  const expected = createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  return safeEqual(signature, expected);
}

export function verifyRazorpayWebhookSignature(body: string, signature: string) {
  const env = getServerEnv();

  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    throw new Error("RAZORPAY_WEBHOOK_SECRET is not configured.");
  }

  const expected = createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(body)
    .digest("hex");

  return safeEqual(signature, expected);
}

function safeEqual(actual: string, expected: string) {
  const actualBuffer = Buffer.from(actual);
  const expectedBuffer = Buffer.from(expected);

  return (
    actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
  );
}
