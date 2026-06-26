import type { Metadata } from "next";
import { Mail, MessageCircle, Phone } from "lucide-react";

import { SiteHeader } from "@/components/marketing/site-header";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact Us",
};

export default function ContactPage() {
  return (
    <main className="luxury-noise min-h-dvh">
      <SiteHeader />
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-32 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          Contact
        </p>
        <h1 className="font-luxury mt-4 text-5xl leading-none text-navy sm:text-7xl">
          We are here when your family is ready.
        </h1>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              href: `mailto:${siteConfig.email}`,
              icon: Mail,
              label: siteConfig.email,
              title: "Email",
            },
            {
              href: `tel:${siteConfig.phone.replace(/\s/g, "")}`,
              icon: Phone,
              label: siteConfig.phone,
              title: "Phone",
            },
            {
              href: `https://wa.me/${siteConfig.whatsappNumber}`,
              icon: MessageCircle,
              label: "Open WhatsApp",
              title: "WhatsApp",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <a
                className="rounded-[2rem] border border-border-soft bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-float"
                href={item.href}
                key={item.title}
              >
                <Icon className="size-7 text-accent" />
                <h2 className="mt-5 text-xl font-semibold text-navy">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600">{item.label}</p>
              </a>
            );
          })}
        </div>
      </section>
    </main>
  );
}
