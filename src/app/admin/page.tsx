import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { IndianRupee, PackageCheck, ScrollText, TrendingUp } from "lucide-react";

import { OrderStatusForm } from "@/components/admin/order-status-form";
import { SiteHeader } from "@/components/marketing/site-header";
import { formatInr } from "@/config/packages";
import { getCsrfToken } from "@/lib/security/csrf";
import { getAdminSession } from "@/lib/security/admin-auth";
import {
  getAdminStats,
  getRecentAdminOrders,
} from "@/repositories/order-repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  const csrfToken = await getCsrfToken();
  let stats = {
    completedReports: 0,
    pendingReports: 0,
    revenuePaise: 0,
    todaysOrders: 0,
  };
  let orders: Awaited<ReturnType<typeof getRecentAdminOrders>> = [];
  let databaseError: string | undefined;

  try {
    [stats, orders] = await Promise.all([getAdminStats(), getRecentAdminOrders()]);
  } catch (error) {
    databaseError =
      error instanceof Error ? error.message : "Database connection failed.";
  }

  return (
    <main className="luxury-noise min-h-dvh">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-32 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Admin dashboard
            </p>
            <h1 className="font-luxury mt-3 text-5xl leading-none text-navy sm:text-7xl">
              Orders and reports
            </h1>
          </div>
          <p className="rounded-full bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
            Signed in as {session.email}
          </p>
        </div>

        {databaseError ? (
          <div className="mt-8 rounded-[2rem] border border-danger/20 bg-white p-6 text-sm text-danger shadow-card">
            {databaseError}
          </div>
        ) : null}

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {[
            {
              icon: PackageCheck,
              label: "Today's Orders",
              value: stats.todaysOrders.toString(),
            },
            {
              icon: IndianRupee,
              label: "Revenue",
              value: formatInr(stats.revenuePaise / 100),
            },
            {
              icon: ScrollText,
              label: "Pending Reports",
              value: stats.pendingReports.toString(),
            },
            {
              icon: TrendingUp,
              label: "Completed Reports",
              value: stats.completedReports.toString(),
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                className="rounded-[2rem] border border-border-soft bg-white p-5 shadow-card"
                key={item.label}
              >
                <Icon className="size-6 text-accent" />
                <p className="mt-5 text-3xl font-bold tracking-[-0.05em] text-navy">
                  {item.value}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-500">
                  {item.label}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid gap-4">
          {orders.map((order) => (
            <article
              className="rounded-[2rem] border border-border-soft bg-white p-5 shadow-card"
              key={order.id}
            >
              <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                    {order.orderNumber}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold tracking-[-0.04em] text-navy">
                    {order.fullName}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {order.email} • {order.phone}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-navy">
                    {order.packageName} • {formatInr(order.amountPaise / 100)}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Order: {order.status} • Report: {order.reportStatus}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">
                    Email {order.emailStatus} • WhatsApp {order.whatsappStatus}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    PDF: {order.pdfUrl ? "Ready" : "Pending"}
                  </p>
                </div>
              </div>
              <OrderStatusForm csrfToken={csrfToken} orderId={order.id} />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
