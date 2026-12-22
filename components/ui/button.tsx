import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-body font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stroke-accessible disabled:pointer-events-none disabled:bg-surface-3 disabled:text-fg-disabled disabled:border-transparent [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Primary action. Use once per view.
        default:
          "bg-brand text-on-brand shadow-[0_2px_0_0_var(--brand-pressed)] hover:bg-brand-hover active:bg-brand-pressed active:shadow-none",
        destructive:
          "bg-danger text-white hover:opacity-90 active:opacity-80",
        // Fluent "secondary" button: bordered neutral surface.
        outline:
          "border border-stroke-1 bg-surface text-fg-1 hover:bg-surface-hover hover:border-stroke-accessible active:bg-surface-pressed",
        secondary:
          "border border-stroke-1 bg-surface text-fg-1 hover:bg-surface-hover hover:border-stroke-accessible active:bg-surface-pressed",
        // Fluent "subtle" button.
        ghost:
          "text-fg-2 hover:text-fg-1 hover:bg-surface-hover active:bg-surface-pressed",
        link: "h-auto px-0 font-normal text-brand-fg underline-offset-4 hover:underline",
        success:
          "bg-success text-white hover:opacity-90 active:opacity-80",
      },
      size: {
        default: "h-9 min-w-24 px-4",
        sm: "h-6 min-w-16 px-2 text-caption",
        lg: "h-11 min-w-28 px-6 text-body-lg",
        xl: "h-12 min-w-32 px-7 text-body-lg",
        icon: "h-9 w-9",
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
