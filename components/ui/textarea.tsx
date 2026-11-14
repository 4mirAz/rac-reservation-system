import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-md border border-[#E2E5EC] bg-white px-3 py-2 text-xs text-[#111827] placeholder:text-[#5B6472] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3A8C] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#2A2F45] dark:bg-[#1A1E2E] dark:text-[#F2F4F8] dark:placeholder:text-[#9AA3B2] dark:focus-visible:ring-[#3B5BDB]",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
