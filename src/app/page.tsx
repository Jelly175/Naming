import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  FileText,
  Heart,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { ViewContentTracker } from "@/components/analytics/view-content-tracker";
import { FaqAccordion } from "@/components/marketing/faq-accordion";
import { PersonalizationWizard } from "@/components/marketing/personalization-wizard";
import { SiteHeader } from "@/components/marketing/site-header";
import {
  MediaMentions,
  TestimonialCarousel,
} from "@/components/marketing/testimonial-carousel";
import { formatInr, namingPackages } from "@/config/packages";
import { siteConfig } from "@/config/site";
import { getCsrfToken } from "@/lib/security/csrf";
import { cn } from "@/utils/cn";

export const metadata: Metadata = {
  title: "India's Premium Baby Naming Platform",
  description:
    "Personalized Indian baby name reports with modern style, cultural depth, numerology, Rashi, PDF delivery, Razorpay Checkout, and WhatsApp updates.",
};

const trustMetrics = [
  ["1,200+", "families guided"],
  ["36 hrs", "premium turnaround"],
  ["4.9/5", "parent rating"],
  ["100%", "secure checkout"],
];

const comparisonRows = [
  ["Personalized shortlist", "25", "50", "100"],
  ["Meaning and pronunciation", "Yes", "Yes", "Yes"],
  ["Numerology and Rashi", "Basic", "Advanced", "Concierge"],
  ["Revision rounds", "-", "2", "Priority"],
  ["WhatsApp updates", "Email only", "Yes", "Priority"],
];

export default async function Home() {
  const csrfToken = await getCsrfToken();

  return (
    <main className="luxury-noise min-h-dvh overflow-hidden" id="top">
      <ViewContentTracker />
      <SiteHeader />
      <JsonLd />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 pt-32 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-28 lg:pt-40">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border-soft bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-accent shadow-sm backdrop-blur">
            <Sparkles className="size-4" />
            India&apos;s premium naming studio
          </div>
          <h1 className="font-luxury mt-8 max-w-4xl text-display text-navy">
            Find a baby name your family will love for life.
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl">
            A modern, deeply personal baby naming experience for Indian parents:
            beautiful names, cultural meaning, numerology, Rashi, pronunciation,
            and a polished PDF report delivered with care.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-navy px-7 text-base font-semibold text-white shadow-float transition hover:bg-brand-strong"
              href="#wizard"
            >
              Start Finding My Baby&apos;s Name
              <ArrowRight className="ml-2 size-5" />
            </a>
            <a
              className="inline-flex min-h-14 items-center justify-center rounded-full border border-border-soft bg-white/75 px-7 text-base font-semibold text-navy shadow-sm transition hover:bg-white"
              href="#sample-report"
            >
              View Sample Report
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-600">
            {["Razorpay secured", "PDF delivery", "WhatsApp updates"].map((item) => (
              <span
                className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-2"
                key={item}
              >
                <ShieldCheck className="size-4 text-success" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-6 rounded-[3rem] bg-gold-soft/20 blur-3xl" />
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/70 bg-white p-4 shadow-float">
            <div className="rounded-[2rem] bg-gradient-to-br from-navy via-[#1a2b45] to-[#4b3a25] p-6 text-white sm:p-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft">
                  Sample preview
                </span>
                <Heart className="size-5 text-gold-soft" />
              </div>
              <div className="mt-20 rounded-[1.5rem] bg-white/10 p-5 backdrop-blur">
                <p className="font-luxury text-6xl leading-none">Aarohi</p>
                <p className="mt-3 text-sm leading-6 text-white/70">
                  Ascending, musical, graceful. Strong Sanskrit roots with
                  modern pronunciation and a soft family fit.
                </p>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  ["9", "Numerology"],
                  ["A", "Initial"],
                  ["96", "Fit score"],
                ].map(([value, label]) => (
                  <div className="rounded-3xl bg-white/10 p-4" key={label}>
                    <p className="text-2xl font-bold">{value}</p>
                    <p className="mt-1 text-[0.68rem] uppercase tracking-[0.14em] text-white/55">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border-soft/70 bg-white/55 py-5">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
          {trustMetrics.map(([value, label]) => (
            <div className="rounded-3xl bg-white/80 p-4 text-center shadow-sm" key={label}>
              <p className="text-2xl font-bold tracking-[-0.04em] text-navy">
                {value}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Section id="problem" eyebrow="The problem" title="A baby name search should not feel like scrolling an endless directory.">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["Too many generic lists", "Most sites show thousands of names without family context, pronunciation notes, or cultural fit."],
            ["Family alignment is hard", "Parents need a calm way to compare modern taste, elders' preferences, initials, and tradition."],
            ["Numerology needs clarity", "Rashi, birth details, and name numbers should be explained simply inside one polished report."],
          ].map(([title, body]) => (
            <div className="rounded-[2rem] border border-border-soft bg-white p-6 shadow-card" key={title}>
              <BadgeCheck className="size-7 text-accent" />
              <h3 className="mt-5 text-xl font-semibold tracking-[-0.04em] text-navy">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow="Personalization" title="Answer a few thoughtful questions. Get the right naming package.">
        <PersonalizationWizard csrfToken={csrfToken} />
      </Section>

      <Section id="how-it-works" eyebrow="How it works" title="A calm concierge flow from details to delivery.">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["01", "Share your preferences", "Gender, birth status, DOB, birth time, place, parent names, initials, and style."],
            ["02", "Checkout securely", "Razorpay Checkout creates an order, verifies signatures, and records payment status."],
            ["03", "Receive your report", "Your order dashboard tracks report status, PDF URL, email, and WhatsApp delivery."],
          ].map(([step, title, body]) => (
            <div className="rounded-[2rem] bg-white p-6 shadow-card" key={step}>
              <p className="font-luxury text-5xl text-gold-soft">{step}</p>
              <h3 className="mt-6 text-xl font-semibold tracking-[-0.04em] text-navy">
                {title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="sample-report" eyebrow="Sample report" title="Designed like a premium decision memo, not a spreadsheet.">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[2rem] border border-border-soft bg-white p-6 shadow-float sm:p-8">
            <div className="flex items-center justify-between border-b border-border-soft pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                  FindBabyNames.online
                </p>
                <h3 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-navy">
                  Premium naming report
                </h3>
              </div>
              <FileText className="size-8 text-accent" />
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {["Meaning", "Pronunciation", "Numerology", "Rashi", "Family fit", "Rarity"].map((item) => (
                <div className="rounded-3xl bg-surface-soft p-4" key={item}>
                  <Check className="size-5 text-success" />
                  <p className="mt-3 font-semibold text-navy">{item}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[2rem] bg-navy p-6 text-white shadow-float sm:p-8">
            <Clock className="size-8 text-gold-soft" />
            <h3 className="font-luxury mt-8 text-4xl leading-none">
              Built for families making one important decision.
            </h3>
            <p className="mt-5 text-sm leading-7 text-white/68">
              The report structure supports PDF delivery, internal notes,
              delivery status, email status, WhatsApp status, and future
              WhatsApp API automation.
            </p>
          </div>
        </div>
      </Section>

      <Section id="packages" eyebrow="Packages" title="Choose the depth of guidance your family needs.">
        <div className="grid gap-5 lg:grid-cols-3">
          {namingPackages.map((item) => {
            const Icon = item.icon;
            const highlighted = item.id === "premium";

            return (
              <div
                className={cn(
                  "relative rounded-[2rem] border p-6 shadow-card",
                  highlighted
                    ? "border-navy bg-navy text-white"
                    : "border-border-soft bg-white text-navy",
                )}
                key={item.id}
              >
                {item.badge ? (
                  <span className="absolute right-5 top-5 rounded-full bg-gold-soft px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-navy">
                    {item.badge}
                  </span>
                ) : null}
                <Icon className={cn("size-8", highlighted ? "text-gold-soft" : "text-accent")} />
                <h3 className="mt-6 text-2xl font-semibold tracking-[-0.05em]">
                  {item.name}
                </h3>
                <p className={cn("mt-2 text-sm leading-7", highlighted ? "text-white/65" : "text-slate-600")}>
                  {item.tagline}
                </p>
                <p className="mt-6 text-4xl font-bold tracking-[-0.06em]">
                  {formatInr(item.price)}
                </p>
                <p className={cn("mt-1 text-sm", highlighted ? "text-white/55" : "text-slate-500")}>
                  {item.reportCount} • {item.turnaround}
                </p>
                <ul className="mt-6 grid gap-3 text-sm">
                  {item.features.map((feature) => (
                    <li className="flex gap-2" key={feature}>
                      <Check className="mt-0.5 size-4 shrink-0 text-success" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <a
                  className={cn(
                    "mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-full px-5 text-sm font-semibold transition",
                    highlighted
                      ? "bg-white text-navy hover:bg-surface-soft"
                      : "bg-navy text-white hover:bg-brand-strong",
                  )}
                  href="#wizard"
                >
                  Select {item.name}
                </a>
              </div>
            );
          })}
        </div>
      </Section>

      <Section eyebrow="Comparison" title="See exactly what changes between packages.">
        <div className="overflow-x-auto rounded-[2rem] border border-border-soft bg-white shadow-card">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead className="bg-surface-soft text-sm text-navy">
              <tr>
                <th className="p-5">Feature</th>
                <th className="p-5">Essential</th>
                <th className="p-5">Premium</th>
                <th className="p-5">Signature</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row) => (
                <tr className="border-t border-border-soft text-sm text-slate-600" key={row[0]}>
                  {row.map((cell, index) => (
                    <td className={cn("p-5", index === 0 && "font-semibold text-navy")} key={`${row[0]}-${index}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section eyebrow="Testimonials" title="Parents choose us when the name has to feel just right.">
        <TestimonialCarousel />
      </Section>

      <Section eyebrow="Featured in" title="A media-ready brand system for India's premium naming category.">
        <MediaMentions />
      </Section>

      <Section id="faq" eyebrow="FAQ" title="Questions parents ask before starting.">
        <FaqAccordion />
      </Section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-[2.5rem] bg-navy p-8 text-center text-white shadow-float sm:p-12 lg:p-16">
          <MessageCircle className="mx-auto size-9 text-gold-soft" />
          <h2 className="font-luxury mx-auto mt-6 max-w-3xl text-5xl leading-none sm:text-6xl">
            Ready to discover the name your baby will carry beautifully?
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/68 sm:text-base">
            Start with the wizard. We will recommend the right package before
            secure checkout.
          </p>
          <a
            className="mt-8 inline-flex min-h-14 items-center justify-center rounded-full bg-white px-7 text-base font-semibold text-navy transition hover:bg-surface-soft"
            href="#wizard"
          >
            Start Finding My Baby&apos;s Name
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function Section({
  children,
  eyebrow,
  id,
  title,
}: {
  children: ReactNode;
  eyebrow: string;
  id?: string;
  title: string;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" id={id}>
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {eyebrow}
        </p>
        <h2 className="font-luxury mt-4 text-title text-navy">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border-soft bg-white/70">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-navy">
            FindBabyNames.online
          </p>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">
            India&apos;s premium baby naming platform for personalized reports,
            secure checkout, and thoughtful delivery.
          </p>
        </div>
        <div>
          <p className="font-semibold text-navy">Quick links</p>
          <div className="mt-4 grid gap-2 text-sm text-slate-600">
            <a href="#packages">Packages</a>
            <a href="#sample-report">Sample report</a>
            <a href="/privacy-policy">Privacy</a>
            <a href="/refund-policy">Refund</a>
            <a href="/terms-and-conditions">Terms</a>
          </div>
        </div>
        <div>
          <p className="font-semibold text-navy">Contact</p>
          <div className="mt-4 grid gap-2 text-sm text-slate-600">
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            <a href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}>{siteConfig.phone}</a>
            <a href={`https://wa.me/${siteConfig.whatsappNumber}`}>WhatsApp</a>
            <a href={siteConfig.social.instagram}>Instagram</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: siteConfig.email,
      telephone: siteConfig.phone,
    },
    name: siteConfig.name,
    url: siteConfig.url,
  };

  return (
    <script
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      type="application/ld+json"
    />
  );
}
