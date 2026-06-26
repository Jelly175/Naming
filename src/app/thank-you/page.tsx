import type { Metadata } from "next";
import { CheckCircle2, Download, MessageCircle, Sparkles } from "lucide-react";

import { SiteHeader } from "@/components/marketing/site-header";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Thank You",
};

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const params = await searchParams;
  const orderNumber = params.order ?? "Your order";

  return (
    <main className="luxury-noise min-h-dvh">
      <SiteHeader />
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-32 sm:px-6 lg:px-8">
        <div className="rounded-[2.5rem] border border-border-soft bg-white p-6 text-center shadow-float sm:p-10">
          <CheckCircle2 className="mx-auto size-14 text-success" />
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Order received
          </p>
          <h1 className="font-luxury mx-auto mt-3 max-w-3xl text-5xl leading-none text-navy sm:text-7xl">
            Your baby naming report is on its way.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600">
            Order ID: <span className="font-semibold text-navy">{orderNumber}</span>.
            We will verify payment, prepare your report, and update delivery
            status by email and WhatsApp.
          </p>
          <div className="mx-auto mt-10 grid max-w-3xl gap-4 text-left md:grid-cols-3">
            {[
              ["1", "Payment verified", "Razorpay confirmation and webhook are checked."],
              ["2", "Report writing", "Your family details shape the shortlist."],
              ["3", "PDF delivery", "Email and WhatsApp delivery statuses are tracked."],
            ].map(([step, title, body]) => (
              <div className="rounded-3xl bg-surface-soft p-5" key={step}>
                <span className="grid size-9 place-items-center rounded-full bg-navy text-sm font-bold text-white">
                  {step}
                </span>
                <h2 className="mt-4 font-semibold text-navy">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 text-sm font-semibold text-white"
              href="#sample"
            >
              <Download className="size-4" />
              Download sample
            </a>
            <a
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#1f7a52] px-6 text-sm font-semibold text-white"
              href={`https://wa.me/${siteConfig.whatsappNumber}`}
            >
              <MessageCircle className="size-4" />
              Join WhatsApp
            </a>
          </div>
        </div>
        <div
          className="mt-8 rounded-[2rem] border border-border-soft bg-white p-6 shadow-card"
          id="sample"
        >
          <Sparkles className="size-6 text-accent" />
          <h2 className="mt-4 text-2xl font-semibold tracking-[-0.05em] text-navy">
            Sample report download
          </h2>
          <p className="mt-2 text-sm leading-7 text-slate-600">
            The production PDF generator can attach a real sample file here.
            This page is already structured for upsells, sample downloads, and
            WhatsApp onboarding.
          </p>
        </div>
      </section>
    </main>
  );
}
