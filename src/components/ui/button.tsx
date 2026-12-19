import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none border-2 font-bold",
    "transition-[transform,box-shadow,border-color,background-color,color] duration-[var(--d-base)] ease-[var(--ease-spring)]",
    "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[var(--gold)]",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: [
          "border-[var(--border)] bg-[var(--accent)] text-[#FFF0DC] shadow-[4px_4px_0_var(--border)]",
          "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--gold)] hover:bg-[var(--accent-hover)] hover:shadow-[6px_6px_0_var(--border)]",
          "active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--border)] active:duration-[var(--d-fast)]",
        ].join(" "),
        secondary: [
          "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-[4px_4px_0_var(--border)]",
          "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--gold)] hover:shadow-[6px_6px_0_var(--border)]",
          "active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--border)] active:duration-[var(--d-fast)]",
        ].join(" "),
        ghost: [
          "border-transparent bg-transparent text-[var(--ink)] shadow-none",
          "hover:border-[var(--gold)] hover:bg-[var(--surface-subtle)]",
          "active:translate-x-[1px] active:translate-y-[1px] active:duration-[var(--d-fast)]",
        ].join(" "),
        icon: [
          "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-[4px_4px_0_var(--border)]",
          "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--gold)] hover:shadow-[6px_6px_0_var(--border)]",
          "active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--border)] active:duration-[var(--d-fast)]",
        ].join(" "),
        // Backwards-compatible aliases
        default: [
          "border-[var(--border)] bg-[var(--accent)] text-[#FFF0DC] shadow-[4px_4px_0_var(--border)]",
          "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--gold)] hover:bg-[var(--accent-hover)] hover:shadow-[6px_6px_0_var(--border)]",
          "active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--border)] active:duration-[var(--d-fast)]",
        ].join(" "),
        destructive: [
          "border-[var(--border)] bg-[var(--accent)] text-[#FFF0DC] shadow-[4px_4px_0_var(--border)]",
          "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--gold)] hover:bg-[var(--accent-hover)] hover:shadow-[6px_6px_0_var(--border)]",
          "active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--border)] active:duration-[var(--d-fast)]",
        ].join(" "),
        outline: [
          "border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] shadow-[4px_4px_0_var(--border)]",
          "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--gold)] hover:shadow-[6px_6px_0_var(--border)]",
          "active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--border)] active:duration-[var(--d-fast)]",
        ].join(" "),
        link: "border-transparent bg-transparent text-[var(--accent-text)] shadow-none underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2 text-sm",
        sm: "h-[38px] px-3 text-xs",
        lg: "h-11 px-8 text-sm",
        icon: "h-10 w-10 p-0",
      },
      morph: {
        true: "transition-all duration-[var(--d-page)] ease-[var(--ease-spring)]",
        false: "",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
      morph: false,
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Enables --d-page (520ms) morph transition (e.g. Resume trigger -> modal/sheet). */
  morph?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, morph = false, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const resolvedSize = variant === "icon" && !size ? "icon" : size;
    return (
      <Comp
        className={cn(buttonVariants({ variant, size: resolvedSize, morph, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
