import { SiteHeader } from "@/components/marketing/site-header";
import { siteConfig } from "@/config/site";

export function LegalPage({
  sections,
  title,
}: {
  sections: Array<{ heading: string; body: string }>;
  title: string;
}) {
  return (
    <main className="luxury-noise min-h-dvh">
      <SiteHeader />
      <section className="mx-auto max-w-4xl px-4 pb-20 pt-32 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          {siteConfig.name}
        </p>
        <h1 className="font-luxury mt-4 text-5xl leading-none text-navy sm:text-7xl">
          {title}
        </h1>
        <div className="mt-10 grid gap-5">
          {sections.map((section) => (
            <article
              className="rounded-[2rem] border border-border-soft bg-white p-6 shadow-card"
              key={section.heading}
            >
              <h2 className="text-xl font-semibold tracking-[-0.04em] text-navy">
                {section.heading}
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
