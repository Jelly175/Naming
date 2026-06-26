import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { createEventId, sendMetaConversionEvent } from "@/lib/analytics/events";
import { verifyCsrfToken } from "@/lib/security/csrf";
import {
  getOrderNumberByRazorpayOrderId,
  markPaymentCaptured,
} from "@/repositories/order-repository";
import { verifyRazorpayCheckoutSignature } from "@/services/payment-service";

export const runtime = "nodejs";

const confirmationSchema = z.object({
  razorpay_order_id: z.string().min(6).max(100),
  razorpay_payment_id: z.string().min(6).max(100),
  razorpay_signature: z.string().min(20).max(255),
  eventId: z.string().optional(),
  amount: z.number().optional(),
  packageName: z.string().optional(),
});

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();

  if (
    !verifyCsrfToken(
      cookieStore.get("fbn_csrf")?.value,
      request.headers.get("x-csrf-token"),
    )
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid request token." },
      { status: 403 },
    );
  }

  try {
    const body = confirmationSchema.parse(await request.json());
    const verified = verifyRazorpayCheckoutSignature({
      razorpayOrderId: body.razorpay_order_id,
      razorpayPaymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
    });

    if (!verified) {
      return NextResponse.json(
        { ok: false, error: "Payment signature verification failed." },
        { status: 400 },
      );
    }

    await markPaymentCaptured({
      razorpayOrderId: body.razorpay_order_id,
      razorpayPaymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
    });

    const orderNumber = await getOrderNumberByRazorpayOrderId(
      body.razorpay_order_id,
    );
    const eventId = body.eventId || createEventId("purchase");

    await sendMetaConversionEvent({
      contentName: body.packageName,
      currency: "INR",
      eventId,
      eventName: "Purchase",
      eventSourceUrl: request.headers.get("referer") ?? undefined,
      headers: request.headers,
      value: body.amount,
    });

    return NextResponse.json({
      ok: true,
      data: {
        eventId,
        orderNumber,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { ok: false, error: "Invalid payment confirmation.", details: error.issues },
        { status: 400 },
      );
    }

    console.error("Payment confirmation failed", error);

    return NextResponse.json(
      { ok: false, error: "Unable to confirm payment right now." },
      { status: 500 },
    );
  }
}
