import { NextResponse, type NextRequest } from "next/server";

import {
  markPaymentCaptured,
  markPaymentFailed,
} from "@/repositories/order-repository";
import { verifyRazorpayWebhookSignature } from "@/services/payment-service";

export const runtime = "nodejs";

type RazorpayWebhookPayload = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
      };
    };
  };
};

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!signature || !verifyRazorpayWebhookSignature(body, signature)) {
    return NextResponse.json(
      { ok: false, error: "Invalid webhook signature." },
      { status: 400 },
    );
  }

  const payload = JSON.parse(body) as RazorpayWebhookPayload;
  const payment = payload.payload?.payment?.entity;
  const orderId = payment?.order_id ?? payload.payload?.order?.entity?.id;

  if (!orderId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  if (payload.event === "payment.captured" && payment?.id) {
    await markPaymentCaptured({
      razorpayOrderId: orderId,
      razorpayPaymentId: payment.id,
    });
  }

  if (payload.event === "payment.failed") {
    await markPaymentFailed(orderId);
  }

  return NextResponse.json({ ok: true });
}
