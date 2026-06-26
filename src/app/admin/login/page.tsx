import type { Metadata } from "next";

import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { SiteHeader } from "@/components/marketing/site-header";
import { getCsrfToken } from "@/lib/security/csrf";

export const metadata: Metadata = {
  title: "Admin Login",
};

export default async function AdminLoginPage() {
  const csrfToken = await getCsrfToken();

  return (
    <main className="luxury-noise min-h-dvh">
      <SiteHeader />
      <section className="mx-auto max-w-md px-4 pb-20 pt-32 sm:px-6">
        <div className="rounded-[2rem] border border-border-soft bg-white p-6 shadow-float">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Secure admin
          </p>
          <h1 className="font-luxury mt-3 text-5xl leading-none text-navy">
            Order dashboard
          </h1>
          <div className="mt-8">
            <AdminLoginForm csrfToken={csrfToken} />
          </div>
        </div>
      </section>
    </main>
  );
}
