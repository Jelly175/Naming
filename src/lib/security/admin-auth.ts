import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

import { getServerEnv } from "@/config/env";

export const ADMIN_SESSION_COOKIE = "fbn_admin_session";

type AdminSession = {
  email: string;
  exp: number;
};

function sessionSecret() {
  const env = getServerEnv();
  return env.ADMIN_SESSION_SECRET || env.RAZORPAY_KEY_SECRET || "dev-admin-secret";
}

function sign(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

export function createAdminSession(email: string) {
  const payload: AdminSession = {
    email,
    exp: Date.now() + 1000 * 60 * 60 * 8,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");

  return `${encoded}.${sign(encoded)}`;
}

export function verifyAdminSession(value?: string) {
  if (!value) {
    return undefined;
  }

  const [encoded, signature] = value.split(".");

  if (!encoded || !signature) {
    return undefined;
  }

  const expected = sign(encoded);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return undefined;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as AdminSession;

    if (!payload.email || payload.exp < Date.now()) {
      return undefined;
    }

    return payload;
  } catch {
    return undefined;
  }
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  return verifyAdminSession(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export function getAdminSessionFromRequest(request: NextRequest) {
  return verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
}
