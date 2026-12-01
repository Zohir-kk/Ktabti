import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#0A382C] text-white",
        secondary: "border-slate-200 bg-slate-100 text-slate-800",
        outline: "border-slate-200 bg-white text-slate-700",
        emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
        amber: "border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]",
        rose: "border-[#FECDD3] bg-[#FFE4E6] text-[#9F1239]",
        indigo: "border-[#C7D2FE] bg-[#E0E7FF] text-[#3730A3]",
        orange: "border-[#FED7AA] bg-[#FFEDD5] text-[#9A3412]",
        sky: "border-[#BAE6FD] bg-[#E0F2FE] text-[#075985]",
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
