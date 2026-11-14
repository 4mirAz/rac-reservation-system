import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#1B3A8C] text-white hover:bg-[#142A66] dark:bg-[#3B5BDB]",
        secondary:
          "border-transparent bg-[#F4F5F7] text-[#111827] dark:bg-[#24293D] dark:text-[#F2F4F8]",
        destructive:
          "border-transparent bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
        outline:
          "text-[#111827] border-[#E2E5EC] dark:text-[#F2F4F8] dark:border-[#2A2F45]",
        // Status rasmi RAC dari DESIGN_SYSTEM.md
        pending:
          "border-amber-200 bg-[#FEF3C7] text-[#92400E] dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-200",
        approved:
          "border-emerald-200 bg-[#DCFCE7] text-[#166534] dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-200",
        rejected:
          "border-red-200 bg-[#FEE2E2] text-[#991B1B] dark:bg-red-950/50 dark:border-red-800 dark:text-red-200",
        cancelled:
          "border-gray-200 bg-[#F3F4F6] text-[#4B5563] dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300",
        partially_approved:
          "border-blue-200 bg-[#DBEAFE] text-[#1E40AF] dark:bg-blue-950/50 dark:border-blue-800 dark:text-blue-200",
        overdue_return:
          "border-orange-200 bg-[#FFEDD5] text-[#9A3412] dark:bg-orange-950/50 dark:border-orange-800 dark:text-orange-200",
        rac:
          "border-transparent bg-[#1B3A8C] text-white font-medium dark:bg-[#3B5BDB]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
