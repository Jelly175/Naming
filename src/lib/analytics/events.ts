import "server-only";
import { createHash, randomUUID } from "node:crypto";

import { getServerEnv } from "@/config/env";
import { getClientIp } from "@/lib/security/input";

export type MetaEventName =
  | "PageView"
  | "ViewContent"
  | "Lead"
  | "InitiateCheckout"
  | "Purchase";

export function createEventId(prefix: string) {
  return `${prefix}_${Date.now()}_${randomUUID()}`;
}

function sha256(value?: string | null) {
  if (!value) {
    return undefined;
  }

  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export async function sendMetaConversionEvent({
  eventId,
  eventName,
  eventSourceUrl,
  headers,
  email,
  phone,
  value,
  currency = "INR",
  contentName,
}: {
  eventId: string;
  eventName: MetaEventName;
  eventSourceUrl?: string;
  headers: Headers;
  email?: string;
  phone?: string;
  value?: number;
  currency?: string;
  contentName?: string;
}) {
  const env = getServerEnv();
  const pixelId = env.META_PIXEL_ID || env.NEXT_PUBLIC_META_PIXEL_ID;

  if (!pixelId || !env.META_ACCESS_TOKEN) {
    return { skipped: true as const, reason: "META_CAPI_NOT_CONFIGURED" };
  }

  const payload = {
    data: [
      {
        event_id: eventId,
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        action_source: "website",
        event_source_url: eventSourceUrl,
        user_data: {
          client_ip_address: getClientIp(headers),
          client_user_agent: headers.get("user-agent") ?? undefined,
          em: sha256(email),
          ph: sha256(phone),
        },
        custom_data: {
          currency,
          value,
          content_name: contentName,
        },
      },
    ],
  };

  const response = await fetch(
    `https://graph.facebook.com/v19.0/${pixelId}/events?access_token=${env.META_ACCESS_TOKEN}`,
    {
      body: JSON.stringify(payload),
      headers: { "content-type": "application/json" },
      method: "POST",
    },
  );

  if (!response.ok) {
    return {
      skipped: false as const,
      ok: false as const,
      status: response.status,
    };
  }

  return { skipped: false as const, ok: true as const };
}
