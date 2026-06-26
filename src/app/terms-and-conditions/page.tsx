import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      sections={[
        {
          heading: "Service scope",
          body: "FindBabyNames.online provides curated baby name recommendations and report delivery. Reports are guidance tools for parents and do not replace religious, medical, legal, or astrological professional advice.",
        },
        {
          heading: "Orders and payments",
          body: "Orders are created through Razorpay Checkout API. Payment status is updated after signed checkout confirmation and Razorpay webhook verification.",
        },
        {
          heading: "Delivery",
          body: "Report timelines vary by package and begin after payment confirmation and receipt of complete wizard information. PDF URL, email status, and WhatsApp status are tracked per order.",
        },
        {
          heading: "Acceptable use",
          body: "You agree to provide accurate contact and birth details and not misuse the website, admin surfaces, payment flow, or support channels.",
        },
      ]}
    />
  );
}
