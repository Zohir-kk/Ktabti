import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs md:text-[13px] font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#0A382C] text-white dark:bg-emerald-600 dark:text-white",
        secondary:
          "border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200",
        outline:
          "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
        emerald:
          "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300",
        amber:
          "border-[#FDE68A] bg-[#FEF3C7] text-[#92400E] dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300",
        rose: "border-[#FECDD3] bg-[#FFE4E6] text-[#9F1239] dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300",
        indigo:
          "border-[#C7D2FE] bg-[#E0E7FF] text-[#3730A3] dark:border-indigo-800/70 dark:bg-indigo-950/60 dark:text-indigo-300",
        orange:
          "border-[#FED7AA] bg-[#FFEDD5] text-[#9A3412] dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-300",
        sky: "border-[#BAE6FD] bg-[#E0F2FE] text-[#075985] dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-300",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
