"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, LockKeyhole, Sparkles } from "lucide-react";

import { Button } from "@/components/ui";
import {
  formatInr,
  getPackageById,
  namingPackages,
  type PackageId,
} from "@/config/packages";
import { siteConfig } from "@/config/site";
import { trackBrowserEvent } from "@/lib/analytics/browser";
import { cn } from "@/utils/cn";

type Answers = {
  gender: string;
  birthStatus: string;
  dob: string;
  birthTime: string;
  birthPlace: string;
  parentNames: string;
  preferredInitial: string;
  nameStyle: string[];
  fullName: string;
  email: string;
  phone: string;
  city: string;
};

type CheckoutResponse = {
  ok: boolean;
  error?: string;
  data?: {
    amount: number;
    currency: string;
    customer: {
      email: string;
      name: string;
      phone: string;
    };
    eventId: string;
    orderNumber: string;
    packageName: string;
    razorpayOrderId: string;
  };
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const steps = [
  { id: "gender", label: "Baby", type: "choice" },
  { id: "birth", label: "Birth details", type: "birth" },
  { id: "parents", label: "Family", type: "parents" },
  { id: "style", label: "Style", type: "multi" },
  { id: "contact", label: "Contact", type: "contact" },
  { id: "recommendation", label: "Package", type: "recommendation" },
] as const;

const initialAnswers: Answers = {
  birthPlace: "",
  birthStatus: "expected",
  birthTime: "",
  city: "",
  dob: "",
  email: "",
  fullName: "",
  gender: "girl",
  nameStyle: ["modern"],
  parentNames: "",
  phone: "",
  preferredInitial: "",
};

export function PersonalizationWizard({ csrfToken }: { csrfToken: string }) {
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPackageId, setSelectedPackageId] = useState<PackageId>("premium");
  const [status, setStatus] = useState<string>();
  const sessionId = useMemo(() => createSessionId(), []);
  const recommendedPackageId = getRecommendedPackage(answers);
  const selectedPackage = getPackageById(selectedPackageId) ?? namingPackages[1];
  const progress = ((currentStep + 1) / steps.length) * 100;

  function updateAnswer<K extends keyof Answers>(key: K, value: Answers[K]) {
    setAnswers((current) => ({ ...current, [key]: value }));
  }

  async function next() {
    if (currentStep === steps.length - 2) {
      const packageId = getRecommendedPackage(answers);
      setSelectedPackageId(packageId);
      await captureLead(packageId);
    }

    setCurrentStep((value) => Math.min(value + 1, steps.length - 1));
  }

  async function captureLead(packageId: PackageId) {
    if (!answers.email || !answers.phone || !answers.fullName) {
      return;
    }

    try {
      const response = await fetch("/api/wizard/lead", {
        body: JSON.stringify({
          email: answers.email,
          fullName: answers.fullName,
          packageId,
          phone: answers.phone,
          sessionId,
        }),
        headers: {
          "content-type": "application/json",
          "x-csrf-token": csrfToken,
        },
        method: "POST",
      });
      const result = (await response.json()) as { eventId?: string };
      trackBrowserEvent(
        "Lead",
        { content_name: packageId },
        result.eventId ?? `lead_${Date.now()}`,
      );
    } catch {
      // Lead capture should never block checkout.
    }
  }

  async function startCheckout() {
    setStatus("Preparing secure Razorpay Checkout...");

    try {
      const response = await fetch("/api/checkout/create-order", {
        body: JSON.stringify({
          answers: toWizardAnswerPayload(answers),
          city: answers.city,
          email: answers.email,
          fullName: answers.fullName,
          packageId: selectedPackageId,
          phone: answers.phone,
          recommendedPackageId,
          sessionId,
        }),
        headers: {
          "content-type": "application/json",
          "x-csrf-token": csrfToken,
        },
        method: "POST",
      });
      const result = (await response.json()) as CheckoutResponse;

      if (!result.ok || !result.data) {
        throw new Error(result.error ?? "Checkout could not be started.");
      }

      trackBrowserEvent(
        "InitiateCheckout",
        {
          currency: "INR",
          items: [{ item_id: selectedPackage.id, item_name: selectedPackage.name }],
          value: selectedPackage.price,
        },
        result.data.eventId,
      );

      await loadRazorpayScript();
      const RazorpayConstructor = window.Razorpay;

      if (!RazorpayConstructor) {
        throw new Error("Razorpay could not be loaded.");
      }

      const razorpay = new RazorpayConstructor({
        amount: result.data.amount,
        currency: result.data.currency,
        description: "Personalized baby name report",
        handler: async (paymentResponse: Record<string, string>) => {
          setStatus("Verifying payment...");
          const confirmResponse = await fetch("/api/checkout/confirm", {
            body: JSON.stringify({
              ...paymentResponse,
              amount: selectedPackage.price,
              eventId: result.data?.eventId,
              packageName: selectedPackage.name,
            }),
            headers: {
              "content-type": "application/json",
              "x-csrf-token": csrfToken,
            },
            method: "POST",
          });
          const confirmation = (await confirmResponse.json()) as {
            ok: boolean;
            data?: { eventId?: string; orderNumber?: string };
          };

          if (!confirmation.ok) {
            throw new Error("Payment verification failed.");
          }

          trackBrowserEvent(
            "Purchase",
            {
              currency: "INR",
              transaction_id: confirmation.data?.orderNumber,
              value: selectedPackage.price,
            },
            confirmation.data?.eventId ?? result.data?.eventId,
          );

          window.location.href = `/thank-you?order=${confirmation.data?.orderNumber ?? result.data?.orderNumber}`;
        },
        image: "/next.svg",
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        modal: {
          ondismiss: () => setStatus(undefined),
        },
        name: siteConfig.name,
        order_id: result.data.razorpayOrderId,
        prefill: result.data.customer,
        theme: {
          color: "#13233b",
        },
      });

      razorpay.open();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Checkout failed.");
    }
  }

  return (
    <section
      className="mx-auto grid max-w-6xl gap-8 rounded-[2rem] border border-white/70 bg-white/80 p-4 shadow-float backdrop-blur sm:p-6 lg:grid-cols-[0.88fr_1.12fr] lg:p-8"
      id="wizard"
    >
      <div className="rounded-[1.75rem] bg-navy p-6 text-white sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold-soft">
          <Sparkles className="size-4" />
          Personalization wizard
        </div>
        <h2 className="font-luxury mt-8 text-4xl leading-none sm:text-5xl">
          A name report shaped around your baby.
        </h2>
        <p className="mt-5 text-sm leading-7 text-white/68 sm:text-base">
          Share the details parents usually discuss at home: gender, birth
          timing, place, parent names, initials, and style. The wizard recommends
          the right package before checkout.
        </p>
        <div className="mt-8 h-2 overflow-hidden rounded-full bg-white/10">
          <motion.div
            animate={{ width: `${progress}%` }}
            className="h-full rounded-full bg-gold-soft"
          />
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 text-xs text-white/60">
          <span>Secure checkout</span>
          <span>PDF delivery</span>
          <span>WhatsApp updates</span>
        </div>
      </div>

      <div className="min-h-[520px] rounded-[1.75rem] border border-border-soft bg-surface p-5 sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Step {currentStep + 1} of {steps.length}
            </p>
            <h3 className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-navy">
              {steps[currentStep].label}
            </h3>
          </div>
          <span className="rounded-full bg-surface-soft px-3 py-1 text-xs font-semibold text-navy">
            {recommendedPackageId}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            initial={{ opacity: 0, y: 12 }}
            key={steps[currentStep].id}
            transition={{ duration: 0.22 }}
          >
            {currentStep === 0 ? (
              <ChoiceGrid
                options={["girl", "boy", "surprise me"]}
                value={answers.gender}
                onChange={(value) => updateAnswer("gender", value)}
              />
            ) : null}

            {currentStep === 1 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <ChoiceGrid
                  className="sm:col-span-2"
                  options={["expected", "born"]}
                  value={answers.birthStatus}
                  onChange={(value) => updateAnswer("birthStatus", value)}
                />
                <Field label="Date of birth / due date">
                  <input
                    className={inputClassName}
                    onChange={(event) => updateAnswer("dob", event.target.value)}
                    type="date"
                    value={answers.dob}
                  />
                </Field>
                <Field label="Birth time">
                  <input
                    className={inputClassName}
                    onChange={(event) =>
                      updateAnswer("birthTime", event.target.value)
                    }
                    type="time"
                    value={answers.birthTime}
                  />
                </Field>
                <Field className="sm:col-span-2" label="Birth place">
                  <input
                    className={inputClassName}
                    onChange={(event) =>
                      updateAnswer("birthPlace", event.target.value)
                    }
                    placeholder="City, state"
                    value={answers.birthPlace}
                  />
                </Field>
              </div>
            ) : null}

            {currentStep === 2 ? (
              <div className="grid gap-4">
                <Field label="Parent names">
                  <input
                    className={inputClassName}
                    onChange={(event) =>
                      updateAnswer("parentNames", event.target.value)
                    }
                    placeholder="Aarav & Diya"
                    value={answers.parentNames}
                  />
                </Field>
                <Field label="Preferred initial">
                  <input
                    className={inputClassName}
                    maxLength={2}
                    onChange={(event) =>
                      updateAnswer("preferredInitial", event.target.value.toUpperCase())
                    }
                    placeholder="A"
                    value={answers.preferredInitial}
                  />
                </Field>
              </div>
            ) : null}

            {currentStep === 3 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {["modern", "traditional", "rare", "numerology", "rashi", "everything"].map(
                  (style) => (
                    <button
                      className={cn(
                        "rounded-3xl border p-4 text-left text-sm font-semibold capitalize transition",
                        answers.nameStyle.includes(style)
                          ? "border-navy bg-navy text-white"
                          : "border-border-soft bg-white text-navy hover:bg-surface-soft",
                      )}
                      key={style}
                      onClick={() => {
                        const nextStyles = answers.nameStyle.includes(style)
                          ? answers.nameStyle.filter((item) => item !== style)
                          : [...answers.nameStyle, style];
                        updateAnswer("nameStyle", nextStyles);
                      }}
                      type="button"
                    >
                      {style}
                    </button>
                  ),
                )}
              </div>
            ) : null}

            {currentStep === 4 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field className="sm:col-span-2" label="Your name">
                  <input
                    className={inputClassName}
                    onChange={(event) =>
                      updateAnswer("fullName", event.target.value)
                    }
                    placeholder="Parent full name"
                    value={answers.fullName}
                  />
                </Field>
                <Field label="Email">
                  <input
                    className={inputClassName}
                    onChange={(event) => updateAnswer("email", event.target.value)}
                    placeholder="you@example.com"
                    type="email"
                    value={answers.email}
                  />
                </Field>
                <Field label="WhatsApp number">
                  <input
                    className={inputClassName}
                    onChange={(event) => updateAnswer("phone", event.target.value)}
                    placeholder="+91"
                    value={answers.phone}
                  />
                </Field>
                <Field className="sm:col-span-2" label="City">
                  <input
                    className={inputClassName}
                    onChange={(event) => updateAnswer("city", event.target.value)}
                    placeholder="Mumbai"
                    value={answers.city}
                  />
                </Field>
              </div>
            ) : null}

            {currentStep === 5 ? (
              <div className="grid gap-4">
                <div className="rounded-[1.5rem] bg-surface-soft p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                    Recommended
                  </p>
                  <h4 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-navy">
                    {getPackageById(recommendedPackageId)?.name} report
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Based on your selected style and birth details, this gives
                    the right depth without overbuying.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {namingPackages.map((item) => (
                    <button
                      className={cn(
                        "rounded-3xl border p-4 text-left transition",
                        selectedPackageId === item.id
                          ? "border-navy bg-navy text-white"
                          : "border-border-soft bg-white text-navy hover:bg-surface-soft",
                      )}
                      key={item.id}
                      onClick={() => setSelectedPackageId(item.id)}
                      type="button"
                    >
                      <span className="text-sm font-semibold">{item.name}</span>
                      <span className="mt-2 block text-lg font-bold">
                        {formatInr(item.price)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            disabled={currentStep === 0}
            onClick={() => setCurrentStep((value) => Math.max(value - 1, 0))}
            variant="outline"
          >
            <ArrowLeft className="mr-2 size-4" />
            Back
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button onClick={next}>
              Continue
              <ArrowRight className="ml-2 size-4" />
            </Button>
          ) : (
            <Button onClick={startCheckout} variant="premium">
              {status?.startsWith("Preparing") ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <LockKeyhole className="mr-2 size-4" />
              )}
              Start secure checkout
            </Button>
          )}
        </div>
        {status ? <p className="mt-4 text-sm text-slate-500">{status}</p> : null}
      </div>
    </section>
  );
}

function ChoiceGrid({
  className,
  onChange,
  options,
  value,
}: {
  className?: string;
  onChange: (value: string) => void;
  options: string[];
  value: string;
}) {
  return (
    <div className={cn("grid gap-3 sm:grid-cols-3", className)}>
      {options.map((option) => (
        <button
          className={cn(
            "rounded-3xl border p-5 text-left text-sm font-semibold capitalize transition",
            value === option
              ? "border-navy bg-navy text-white"
              : "border-border-soft bg-white text-navy hover:bg-surface-soft",
          )}
          key={option}
          onClick={() => onChange(option)}
          type="button"
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function Field({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <label className={cn("grid gap-2", className)}>
      <span className="text-sm font-semibold text-navy">{label}</span>
      {children}
    </label>
  );
}

const inputClassName =
  "min-h-14 rounded-2xl border border-border-soft bg-white px-4 text-base text-navy outline-none transition focus:border-accent focus:ring-4 focus:ring-[#d8bf82]/20";

function getRecommendedPackage(answers: Answers): PackageId {
  const wantsDepth = answers.nameStyle.some((style) =>
    ["numerology", "rashi", "everything"].includes(style),
  );
  const wantsRare = answers.nameStyle.includes("rare");

  if (answers.nameStyle.includes("everything") || (wantsDepth && wantsRare)) {
    return "signature";
  }

  if (wantsDepth || wantsRare || answers.birthTime || answers.birthPlace) {
    return "premium";
  }

  return "essential";
}

function toWizardAnswerPayload(answers: Answers) {
  return [
    { answer: answers.gender, question: "Boy / Girl", stepIndex: 0 },
    { answer: answers.birthStatus, question: "Expected / Born", stepIndex: 1 },
    { answer: answers.dob, question: "DOB", stepIndex: 2 },
    { answer: answers.birthTime, question: "Birth Time", stepIndex: 3 },
    { answer: answers.birthPlace, question: "Birth Place", stepIndex: 4 },
    { answer: answers.parentNames, question: "Parent Names", stepIndex: 5 },
    { answer: answers.preferredInitial, question: "Preferred Initial", stepIndex: 6 },
    { answer: answers.nameStyle, question: "Name Style", stepIndex: 7 },
  ];
}

function loadRazorpayScript() {
  if (window.Razorpay) {
    return Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Razorpay could not be loaded."));
    document.body.appendChild(script);
  });
}

function createSessionId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}
