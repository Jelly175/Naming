export type BrowserEventName =
  | "PageView"
  | "ViewContent"
  | "Lead"
  | "InitiateCheckout"
  | "Purchase";

declare global {
  interface Window {
    fbq?: (
      method: "track" | "trackCustom",
      eventName: string,
      params?: Record<string, unknown>,
      options?: { eventID?: string },
    ) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackBrowserEvent(
  eventName: BrowserEventName,
  params: Record<string, unknown> = {},
  eventId?: string,
) {
  if (typeof window === "undefined") {
    return;
  }

  window.fbq?.("track", eventName, params, eventId ? { eventID: eventId } : {});
  window.gtag?.("event", toGaEventName(eventName), params);
  window.dataLayer?.push({
    event: toGaEventName(eventName),
    event_id: eventId,
    ...params,
  });
}

function toGaEventName(eventName: BrowserEventName) {
  const map: Record<BrowserEventName, string> = {
    PageView: "page_view",
    ViewContent: "view_item",
    Lead: "generate_lead",
    InitiateCheckout: "begin_checkout",
    Purchase: "purchase",
  };

  return map[eventName];
}
