import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#1B3A8C] text-white hover:bg-[#142A66]",
        secondary:
          "border-transparent bg-[#F4F5F7] text-[#111827]",
        destructive:
          "border-transparent bg-red-100 text-red-800",
        outline:
          "text-[#111827] border-[#E2E5EC]",
        // Status rasmi RAC dari DESIGN_SYSTEM.md
        pending:
          "border-amber-200 bg-[#FEF3C7] text-[#92400E]",
        approved:
          "border-emerald-200 bg-[#DCFCE7] text-[#166534]",
        rejected:
          "border-red-200 bg-[#FEE2E2] text-[#991B1B]",
        cancelled:
          "border-gray-200 bg-[#F3F4F6] text-[#4B5563]",
        partially_approved:
          "border-blue-200 bg-[#DBEAFE] text-[#1E40AF]",
        overdue_return:
          "border-orange-200 bg-[#FFEDD5] text-[#9A3412]",
        rac:
          "border-transparent bg-[#1B3A8C] text-white font-medium",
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
