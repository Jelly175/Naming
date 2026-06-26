"use client";

import { useEffect, useState } from "react";
import { Menu, MessageCircle, Phone, X } from "lucide-react";

import { siteConfig } from "@/config/site";
import { cn } from "@/utils/cn";

const navigation = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#packages", label: "Packages" },
  { href: "#sample-report", label: "Sample" },
  { href: "#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        isScrolled
          ? "border-b border-border-soft/80 bg-white/92 shadow-sm backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a className="group inline-flex items-center gap-3" href="#top">
          <span className="grid size-10 place-items-center rounded-2xl bg-navy text-sm font-bold text-gold-soft shadow-card">
            F
          </span>
          <span>
            <span className="block text-sm font-semibold tracking-[0.22em] text-navy">
              FINDBABYNAMES
            </span>
            <span className="-mt-0.5 block text-xs text-slate-500">online</span>
          </span>
        </a>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 lg:flex">
          {navigation.map((item) => (
            <a
              className="transition-colors hover:text-navy"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-soft bg-white/70 px-4 text-sm font-semibold text-navy shadow-sm transition hover:bg-white"
            href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
          >
            <Phone className="size-4" />
            Call
          </a>
          <a
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#1f7a52] px-4 text-sm font-semibold text-white shadow-card transition hover:bg-[#176342]"
            href={`https://wa.me/${siteConfig.whatsappNumber}`}
            rel="noreferrer"
            target="_blank"
          >
            <MessageCircle className="size-4" />
            WhatsApp
          </a>
        </div>

        <button
          aria-label="Toggle menu"
          className="grid size-11 place-items-center rounded-full border border-border-soft bg-white/80 text-navy lg:hidden"
          onClick={() => setIsOpen((value) => !value)}
          type="button"
        >
          {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {isOpen ? (
        <div className="border-t border-border-soft bg-white px-4 py-4 shadow-float lg:hidden">
          <nav className="grid gap-2">
            {navigation.map((item) => (
              <a
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-navy hover:bg-surface-soft"
                href={item.href}
                key={item.href}
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border-soft text-sm font-semibold text-navy"
              href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
            >
              <Phone className="size-4" />
              Call
            </a>
            <a
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#1f7a52] text-sm font-semibold text-white"
              href={`https://wa.me/${siteConfig.whatsappNumber}`}
              rel="noreferrer"
              target="_blank"
            >
              <MessageCircle className="size-4" />
              WhatsApp
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
