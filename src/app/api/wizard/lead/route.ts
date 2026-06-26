import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { createEventId, sendMetaConversionEvent } from "@/lib/analytics/events";
import { emailSchema, phoneSchema, safeTextSchema } from "@/lib/security/input";
import { verifyCsrfToken } from "@/lib/security/csrf";

export const runtime = "nodejs";

const leadSchema = z.object({
  sessionId: safeTextSchema(120),
  fullName: safeTextSchema(120),
  email: emailSchema,
  phone: phoneSchema,
  packageId: safeTextSchema(40),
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
    const body = leadSchema.parse(await request.json());
    const eventId = createEventId("lead");

    await sendMetaConversionEvent({
      contentName: body.packageId,
      email: body.email,
      eventId,
      eventName: "Lead",
      eventSourceUrl: request.headers.get("referer") ?? undefined,
      headers: request.headers,
      phone: body.phone,
    });

    return NextResponse.json({
      ok: true,
      eventId,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid lead details.",
          details: error.issues,
        },
        { status: 400 },
      );
    }

    console.error("Lead capture failed", error);

    return NextResponse.json(
      { ok: false, error: "Unable to save this lead right now." },
      { status: 500 },
    );
  }
}
