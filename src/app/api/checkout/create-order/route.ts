import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { getPackageById } from "@/config/packages";
import { siteConfig } from "@/config/site";
import { createEventId, sendMetaConversionEvent } from "@/lib/analytics/events";
import { verifyCsrfToken } from "@/lib/security/csrf";
import { emailSchema, phoneSchema, safeTextSchema } from "@/lib/security/input";
import {
  attachRazorpayPayment,
  createCheckoutDraft,
} from "@/repositories/order-repository";
import { createRazorpayOrder } from "@/services/payment-service";

export const runtime = "nodejs";

const wizardAnswerSchema = z.object({
  question: safeTextSchema(120),
  answer: z.unknown(),
  stepIndex: z.coerce.number().int().min(0).max(30),
});

const checkoutSchema = z.object({
  sessionId: safeTextSchema(120),
  fullName: safeTextSchema(120),
  email: emailSchema,
  phone: phoneSchema,
  city: safeTextSchema(120).optional(),
  packageId: z.enum(["essential", "premium", "signature"]),
  recommendedPackageId: z.enum(["essential", "premium", "signature"]).optional(),
  answers: z.array(wizardAnswerSchema).min(1).max(30),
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
    const body = checkoutSchema.parse(await request.json());
    const selectedPackage = getPackageById(body.packageId);

    if (!selectedPackage) {
      return NextResponse.json(
        { ok: false, error: "Selected package is unavailable." },
        { status: 400 },
      );
    }

    const eventId = createEventId("checkout");
    const amountPaise = selectedPackage.price * 100;
    const draft = await createCheckoutDraft({
      amountPaise,
      answers: body.answers,
      city: body.city,
      email: body.email,
      eventId,
      fullName: body.fullName,
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      phone: body.phone,
      recommendedPackageId: body.recommendedPackageId,
      sessionId: body.sessionId,
      source: "landing_wizard",
    });
    const receipt = draft.orderNumber;
    const razorpayOrder = await createRazorpayOrder({
      amountPaise,
      notes: {
        customer_id: draft.customerId,
        order_id: draft.orderId,
        order_number: draft.orderNumber,
        package_id: selectedPackage.id,
      },
      receipt,
    });

    await attachRazorpayPayment({
      amountPaise,
      customerId: BigInt(draft.customerId),
      eventId,
      metadata: {
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
        recommendedPackageId: body.recommendedPackageId,
      },
      orderId: BigInt(draft.orderId),
      razorpayOrderId: razorpayOrder.id,
      receipt,
      userId: BigInt(draft.userId),
    });

    await sendMetaConversionEvent({
      contentName: selectedPackage.name,
      currency: "INR",
      email: body.email,
      eventId,
      eventName: "InitiateCheckout",
      eventSourceUrl: request.headers.get("referer") ?? siteConfig.url,
      headers: request.headers,
      phone: body.phone,
      value: selectedPackage.price,
    });

    return NextResponse.json({
      ok: true,
      data: {
        amount: amountPaise,
        currency: "INR",
        customer: {
          email: body.email,
          name: body.fullName,
          phone: body.phone,
        },
        eventId,
        orderNumber: draft.orderNumber,
        packageName: selectedPackage.name,
        razorpayOrderId: razorpayOrder.id,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid checkout details.",
          details: error.issues,
        },
        { status: 400 },
      );
    }

    console.error("Checkout creation failed", error);

    return NextResponse.json(
      { ok: false, error: "Unable to start checkout right now." },
      { status: 500 },
    );
  }
}
