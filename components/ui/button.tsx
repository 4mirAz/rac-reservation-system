import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rac-blue focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-[#1B3A8C] text-white hover:bg-[#142A66] dark:bg-[#3B5BDB] dark:hover:bg-[#2C46B5]",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800",
        outline:
          "border border-[#E2E5EC] bg-white text-[#111827] hover:bg-[#F4F5F7] hover:text-[#111827] dark:border-[#2A2F45] dark:bg-[#1A1E2E] dark:text-[#F2F4F8] dark:hover:bg-[#24293D]",
        secondary:
          "bg-[#F4F5F7] text-[#111827] hover:bg-[#E2E5EC] dark:bg-[#24293D] dark:text-[#F2F4F8] dark:hover:bg-[#2A2F45]",
        ghost:
          "hover:bg-[#F4F5F7] hover:text-[#111827] dark:hover:bg-[#24293D] dark:text-[#F2F4F8]",
        link: "text-[#1B3A8C] underline-offset-4 hover:underline dark:text-[#3B5BDB]",
        accent:
          "bg-[#F5A800] text-[#111827] hover:bg-[#D97706] font-semibold dark:bg-[#FFC531] dark:hover:bg-[#F5A800]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3 text-xs",
        lg: "h-11 rounded-md px-8 text-base",
        icon: "h-10 w-10",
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
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
