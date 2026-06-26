"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Play, Star } from "lucide-react";

const testimonials = [
  {
    name: "Rhea & Karan",
    location: "Bengaluru",
    quote:
      "The shortlist felt thoughtful, premium, and practical. We finally aligned on a name both families loved.",
    type: "Video note",
  },
  {
    name: "Aditi Sharma",
    location: "Delhi NCR",
    quote:
      "The numerology and pronunciation notes made decision-making calm. It did not feel like a copied internet list.",
    type: "Image story",
  },
  {
    name: "Nikhil & Meera",
    location: "Mumbai",
    quote:
      "Signature was worth it for the final memo. The top recommendations felt deeply personal.",
    type: "Review",
  },
];

export function TestimonialCarousel() {
  const [index, setIndex] = useState(0);
  const testimonial = testimonials[index];
  const rating = useMemo(() => Array.from({ length: 5 }), []);

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-border-soft bg-white shadow-card">
      <motion.div
        animate={{ opacity: 1, x: 0 }}
        className="grid gap-0 lg:grid-cols-[0.85fr_1.15fr]"
        initial={{ opacity: 0, x: 16 }}
        key={testimonial.name}
        transition={{ duration: 0.28 }}
      >
        <div className="relative min-h-72 bg-navy p-8 text-white">
          <div className="absolute inset-6 rounded-[1.5rem] border border-white/10" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold-soft">
              <Play className="size-3" />
              {testimonial.type}
            </span>
            <div>
              <p className="font-luxury text-5xl leading-none">5.0</p>
              <div className="mt-3 flex gap-1 text-gold-soft">
                {rating.map((_, itemIndex) => (
                  <Star className="size-4 fill-current" key={itemIndex} />
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="p-7 sm:p-10">
          <p className="text-xl leading-9 tracking-[-0.03em] text-navy sm:text-3xl sm:leading-[1.25]">
            “{testimonial.quote}”
          </p>
          <div className="mt-8 flex items-end justify-between gap-4">
            <div>
              <p className="font-semibold text-navy">{testimonial.name}</p>
              <p className="mt-1 text-sm text-slate-500">{testimonial.location}</p>
            </div>
            <div className="flex gap-2">
              <button
                aria-label="Previous testimonial"
                className="grid size-11 place-items-center rounded-full border border-border-soft text-navy transition hover:bg-surface-soft"
                onClick={() =>
                  setIndex((value) =>
                    value === 0 ? testimonials.length - 1 : value - 1,
                  )
                }
                type="button"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                aria-label="Next testimonial"
                className="grid size-11 place-items-center rounded-full bg-navy text-white transition hover:bg-brand-strong"
                onClick={() =>
                  setIndex((value) => (value + 1) % testimonials.length)
                }
                type="button"
              >
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function MediaMentions() {
  const logos = ["The Hindu", "Mint", "Femina", "YourStory", "Hindustan Times"];

  return (
    <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-3">
      {logos.map((logo, index) => (
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="rounded-full border border-border-soft bg-white px-5 py-3 text-sm font-semibold text-slate-500 shadow-sm"
          initial={{ opacity: 0, y: 12 }}
          key={logo}
          transition={{ delay: index * 0.05 }}
        >
          {logo}
        </motion.div>
      ))}
    </div>
  );
}
