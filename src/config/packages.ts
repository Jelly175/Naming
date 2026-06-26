import { Sparkles, Star, WandSparkles } from "lucide-react";

export type PackageId = "essential" | "premium" | "signature";

export type NamingPackage = {
  id: PackageId;
  name: string;
  tagline: string;
  price: number;
  compareAt?: number;
  turnaround: string;
  reportCount: string;
  icon: typeof Sparkles;
  badge?: string;
  bestFor: string;
  features: string[];
};

export const namingPackages: NamingPackage[] = [
  {
    id: "essential",
    name: "Essential",
    tagline: "A focused shortlist for parents who know the basics.",
    price: 1499,
    turnaround: "48 hour delivery",
    reportCount: "25 curated names",
    icon: Sparkles,
    bestFor: "Clear preferences and one naming direction",
    features: [
      "Personalized name shortlist",
      "Meaning and pronunciation notes",
      "Preferred initial filtering",
      "PDF delivery by email",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    tagline: "The best balance of modern style, tradition, and numerology.",
    price: 2999,
    compareAt: 3999,
    turnaround: "36 hour delivery",
    reportCount: "50 curated names",
    icon: Star,
    badge: "Most chosen",
    bestFor: "Parents comparing modern, traditional, and rare names",
    features: [
      "Everything in Essential",
      "Rashi and numerology alignment",
      "Parent-name harmony review",
      "Two revision rounds",
      "WhatsApp delivery updates",
    ],
  },
  {
    id: "signature",
    name: "Signature",
    tagline: "A concierge naming experience for a once-in-a-lifetime choice.",
    price: 7999,
    turnaround: "Priority delivery",
    reportCount: "100 curated names",
    icon: WandSparkles,
    bestFor: "Families wanting deeper cultural and astrological review",
    features: [
      "Everything in Premium",
      "Consultant-reviewed final shortlist",
      "Sibling and surname compatibility",
      "Priority support",
      "Final top-10 recommendation memo",
    ],
  },
];

export function getPackageById(packageId: string) {
  return namingPackages.find((item) => item.id === packageId);
}

export function formatInr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    currency: "INR",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(amount);
}
