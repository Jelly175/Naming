import type { Metadata } from "next";

import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Refund Policy",
};

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund Policy"
      sections={[
        {
          heading: "Before report work starts",
          body: "If a duplicate order or accidental purchase is reported before research begins, we can review and process an eligible refund through the original Razorpay payment method.",
        },
        {
          heading: "After report preparation",
          body: "Because personalized reports require expert time and custom research, completed or in-progress reports are generally non-refundable. Premium revisions are handled according to package inclusions.",
        },
        {
          heading: "Failed payments",
          body: "Failed or uncaptured payments are not treated as successful orders. If money is debited, Razorpay and your bank usually reverse it according to their timelines.",
        },
        {
          heading: "Contact",
          body: "For refund review, email hello@findbabynames.online with your order ID, payment ID, registered phone number, and reason.",
        },
      ]}
    />
  );
}
