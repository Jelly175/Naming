"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { cn } from "@/utils/cn";

const faqs = [
  {
    question: "How is this different from a baby name list?",
    answer:
      "The report is built around your family inputs: birth details, parent names, preferred initial, style, numerology, Rashi, and usability. You receive a curated shortlist instead of thousands of generic options.",
  },
  {
    question: "Do you support modern and traditional names?",
    answer:
      "Yes. The wizard lets you choose modern, traditional, rare, numerology, Rashi, or everything. Premium and Signature reports blend these directions thoughtfully.",
  },
  {
    question: "How do payments work?",
    answer:
      "Payments run through Razorpay Checkout API. We verify the payment signature and Razorpay webhook before moving the order into report preparation.",
  },
  {
    question: "How will I receive the report?",
    answer:
      "The architecture supports PDF URL, email status, WhatsApp delivery status, and report status tracking. Today the dashboard stores those fields for the operations team.",
  },
  {
    question: "Can I request changes?",
    answer:
      "Premium includes two revision rounds. Signature includes consultant-reviewed refinement and a final top-10 recommendation memo.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="mx-auto grid max-w-3xl gap-3">
      {faqs.map((faq, index) => (
        <div
          className="overflow-hidden rounded-3xl border border-border-soft bg-white"
          key={faq.question}
        >
          <button
            className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-base font-semibold text-navy sm:px-7"
            onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
            type="button"
          >
            {faq.question}
            <ChevronDown
              className={cn(
                "size-5 shrink-0 transition-transform",
                openIndex === index && "rotate-180",
              )}
            />
          </button>
          <AnimatePresence initial={false}>
            {openIndex === index ? (
              <motion.div
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                initial={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <p className="px-5 pb-5 text-sm leading-7 text-slate-600 sm:px-7">
                  {faq.answer}
                </p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
