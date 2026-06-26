"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui";

export function OrderStatusForm({
  csrfToken,
  orderId,
}: {
  csrfToken: string;
  orderId: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string>();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/orders/status", {
      body: JSON.stringify({
        orderId,
        pdfUrl: formData.get("pdfUrl") || undefined,
        reportStatus: formData.get("reportStatus") || undefined,
        status: formData.get("status") || undefined,
      }),
      headers: {
        "content-type": "application/json",
        "x-csrf-token": csrfToken,
      },
      method: "POST",
    });

    setMessage(response.ok ? "Updated" : "Update failed");
    router.refresh();
  }

  return (
    <form className="mt-4 grid gap-3 rounded-3xl bg-surface-soft p-4" onSubmit={onSubmit}>
      <div className="grid gap-3 sm:grid-cols-3">
        <select className={fieldClassName} name="status">
          <option value="">Order status</option>
          <option value="PAID">Paid</option>
          <option value="IN_PROGRESS">In progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <select className={fieldClassName} name="reportStatus">
          <option value="">Report status</option>
          <option value="NOT_STARTED">Not started</option>
          <option value="WRITING">Writing</option>
          <option value="READY">Ready</option>
          <option value="DELIVERED">Delivered</option>
          <option value="REVISION_REQUESTED">Revision requested</option>
        </select>
        <input className={fieldClassName} name="pdfUrl" placeholder="PDF URL" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" type="submit" variant="premium">
          Change status
        </Button>
        <a className="text-sm font-semibold text-navy" href="#">
          Download PDF
        </a>
        <a className="text-sm font-semibold text-navy" href="#">
          Resend Email
        </a>
        <a className="text-sm font-semibold text-navy" href="#">
          Resend WhatsApp
        </a>
        {message ? <span className="text-xs text-slate-500">{message}</span> : null}
      </div>
    </form>
  );
}

const fieldClassName =
  "min-h-11 rounded-2xl border border-border-soft bg-white px-3 text-sm text-navy outline-none";
