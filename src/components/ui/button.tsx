import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#0A382C] text-white hover:bg-[#0D4A3A] shadow-xs dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:text-white",
        secondary:
          "bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 dark:border-slate-700",
        outline:
          "border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800",
        ghost:
          "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100",
        emerald:
          "bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400",
      },
      size: {
        default: "min-h-10 px-4 py-2 text-sm md:text-[15px]",
        sm: "min-h-9 rounded-md px-3 py-1.5 text-xs md:text-sm",
        lg: "min-h-12 sm:min-h-11 rounded-xl sm:rounded-lg px-5 py-2.5 text-base md:text-[15px]",
        icon: "min-h-10 min-w-10 p-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
