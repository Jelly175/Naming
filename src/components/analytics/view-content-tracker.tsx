"use client";

import { useEffect } from "react";

import { trackBrowserEvent } from "@/lib/analytics/browser";

export function ViewContentTracker() {
  useEffect(() => {
    trackBrowserEvent(
      "ViewContent",
      { content_name: "FindBabyNames landing page" },
      `viewcontent_${Date.now()}`,
    );
  }, []);

  return null;
}
