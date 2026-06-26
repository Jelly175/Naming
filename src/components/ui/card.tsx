import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/utils/cn";

const cardVariants = cva("rounded-card transition-shadow", {
  variants: {
    variant: {
      default: "border border-border-soft bg-white shadow-card",
      elevated: "bg-white shadow-float ring-1 ring-slate-950/5",
      premium:
        "bg-gradient-to-br from-navy via-brand to-slate-950 text-white shadow-float",
      soft: "border border-border-soft bg-surface-soft shadow-sm",
    },
    padding: {
      none: "p-0",
      sm: "p-4",
      md: "p-card",
      lg: "p-6",
    },
  },
  defaultVariants: {
    variant: "default",
    padding: "md",
  },
});

type CardProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof cardVariants>;

export function Card({ className, variant, padding, ...props }: CardProps) {
  return (
    <div
      className={cn(cardVariants({ variant, padding }), className)}
      {...props}
    />
  );
}
