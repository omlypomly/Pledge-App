import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-8 w-full py-1 rounded-md border border-stroke-1 border-b-stroke-accessible bg-surface px-3 text-body text-fg-1 placeholder:text-fg-3 hover:border-stroke-accessible focus:outline-none focus:border-b-2 focus:border-b-brand disabled:cursor-not-allowed disabled:border-stroke-2 disabled:text-fg-disabled transition-colors",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
