import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full py-2 resize-y rounded-md border border-stroke-1 border-b-stroke-accessible bg-surface px-3 text-body text-fg-1 placeholder:text-fg-3 hover:border-stroke-accessible focus:outline-none focus:border-b-2 focus:border-b-brand disabled:cursor-not-allowed disabled:border-stroke-2 disabled:text-fg-disabled transition-colors",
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
