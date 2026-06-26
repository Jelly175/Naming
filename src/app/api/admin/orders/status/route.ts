import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { getAdminSessionFromRequest } from "@/lib/security/admin-auth";
import { verifyCsrfToken } from "@/lib/security/csrf";
import { updateOrderStatus } from "@/repositories/order-repository";

export const runtime = "nodejs";

const statusSchema = z.object({
  orderId: z.coerce.bigint().positive(),
  status: z
    .enum(["PAID", "IN_PROGRESS", "COMPLETED", "CANCELLED", "REFUNDED"])
    .optional(),
  reportStatus: z
    .enum(["NOT_STARTED", "WRITING", "READY", "DELIVERED", "REVISION_REQUESTED"])
    .optional(),
  pdfUrl: z.string().url().optional().or(z.literal("")),
});

export async function POST(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 },
    );
  }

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

  const body = statusSchema.parse(await request.json());

  await updateOrderStatus({
    orderId: body.orderId,
    pdfUrl: body.pdfUrl || undefined,
    reportStatus: body.reportStatus,
    status: body.status,
  });

  return NextResponse.json({ ok: true });
}
