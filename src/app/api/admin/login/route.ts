import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { getServerEnv } from "@/config/env";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSession,
} from "@/lib/security/admin-auth";
import { verifyCsrfToken } from "@/lib/security/csrf";

export const runtime = "nodejs";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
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

  const body = loginSchema.safeParse(await request.json());

  if (!body.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid credentials." },
      { status: 400 },
    );
  }

  const env = getServerEnv();
  const emailMatches = env.ADMIN_EMAIL && body.data.email === env.ADMIN_EMAIL;
  const passwordMatches =
    env.ADMIN_PASSWORD && body.data.password === env.ADMIN_PASSWORD;

  if (!emailMatches || !passwordMatches) {
    return NextResponse.json(
      { ok: false, error: "Invalid credentials." },
      { status: 401 },
    );
  }

  cookieStore.set(ADMIN_SESSION_COOKIE, createAdminSession(body.data.email), {
    httpOnly: true,
    maxAge: 60 * 60 * 8,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return NextResponse.json({ ok: true });
}
