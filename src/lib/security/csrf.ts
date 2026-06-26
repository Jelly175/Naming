import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { getServerEnv } from "@/config/env";

const CSRF_COOKIE = "fbn_csrf";

function getSecret() {
  const env = getServerEnv();
  return env.ADMIN_SESSION_SECRET || env.RAZORPAY_KEY_SECRET || "dev-csrf-secret";
}

function sign(value: string) {
  return createHmac("sha256", getSecret()).update(value).digest("hex");
}

export async function getCsrfToken() {
  const cookieStore = await cookies();
  const existing = cookieStore.get(CSRF_COOKIE)?.value;

  if (existing) {
    return existing;
  }

  const nonce = randomBytes(24).toString("hex");
  const token = `${nonce}.${sign(nonce)}`;

  cookieStore.set(CSRF_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return token;
}

export function verifyCsrfToken(cookieToken: string | undefined, headerToken: string | null) {
  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return false;
  }

  const [nonce, signature] = cookieToken.split(".");

  if (!nonce || !signature) {
    return false;
  }

  const expected = sign(nonce);
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  return (
    actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
  );
}
