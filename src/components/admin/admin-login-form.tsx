"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui";

export function AdminLoginForm({ csrfToken }: { csrfToken: string }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError(undefined);
    setLoading(true);

    const response = await fetch("/api/admin/login", {
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
      headers: {
        "content-type": "application/json",
        "x-csrf-token": csrfToken,
      },
      method: "POST",
    });

    setLoading(false);

    if (!response.ok) {
      setError("Invalid admin credentials.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit}>
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-navy">Email</span>
        <input
          className="min-h-14 rounded-2xl border border-border-soft px-4 outline-none focus:border-accent focus:ring-4 focus:ring-[#d8bf82]/20"
          name="email"
          type="email"
        />
      </label>
      <label className="grid gap-2">
        <span className="text-sm font-semibold text-navy">Password</span>
        <input
          className="min-h-14 rounded-2xl border border-border-soft px-4 outline-none focus:border-accent focus:ring-4 focus:ring-[#d8bf82]/20"
          name="password"
          type="password"
        />
      </label>
      <Button disabled={loading} type="submit" variant="premium">
        <LockKeyhole className="mr-2 size-4" />
        {loading ? "Signing in..." : "Sign in"}
      </Button>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </form>
  );
}
