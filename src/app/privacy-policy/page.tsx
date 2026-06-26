import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={[
        {
          heading: "Information we collect",
          body: "We collect contact details, wizard answers, package selection, payment references, delivery status, and support messages needed to prepare and deliver personalized baby name reports.",
        },
        {
          heading: "How we use data",
          body: "Data is used to create your order, personalize recommendations, process Razorpay payments, deliver reports by email or WhatsApp, improve our funnel, and run privacy-conscious analytics.",
        },
        {
          heading: "Analytics and ads",
          body: "We may use Meta Pixel, Meta Conversions API, Google Analytics 4, and Google Tag Manager. Events are deduplicated with event IDs where browser and server events are both sent.",
        },
        {
          heading: "Data security",
          body: "Sensitive server credentials are never exposed to the browser. Database writes use prepared statements, payment webhooks are signature verified, and admin access uses signed HTTP-only sessions.",
        },
      ]}
    />
  );
}
