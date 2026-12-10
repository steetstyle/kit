import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import * as React from "react";
import { cn, focusRing, stateLayer } from "../lib/utils";
import { Spinner } from "./spinner";

export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-label transition-colors select-none",
    focusRing,
    "disabled:pointer-events-none disabled:bg-disabled disabled:text-on-disabled disabled:border-line-disabled",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-md",
  ],
  {
    variants: {
      variant: {
        primary: "bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-pressed",
        secondary: cn("bg-neutral-subtle text-on-surface", stateLayer),
        outline: "border border-line-control bg-transparent text-on-surface hover:bg-overlay-hover active:bg-overlay-pressed",
        ghost: "bg-transparent text-on-surface hover:bg-overlay-hover active:bg-overlay-pressed",
        destructive: "bg-negative text-on-negative hover:bg-negative-hover active:bg-negative-pressed",
        "destructive-outline":
          "border border-line-negative bg-transparent text-on-surface-negative hover:bg-overlay-negative-hover active:bg-overlay-negative-pressed",
        link: "h-auto bg-transparent px-0 text-on-surface-brand underline-offset-4 hover:text-on-surface-brand-hover hover:underline",
      },
      size: {
        xs: "h-control-xs gap-1 rounded-sm px-2 text-caption",
        sm: "h-control-sm gap-1.5 px-3",
        md: "h-control-md px-inset-control",
        lg: "h-control-lg px-5",
        "icon-xs": "size-control-xs rounded-sm",
        "icon-sm": "size-control-sm",
        icon: "size-control-md",
        "icon-lg": "size-control-lg",
      },
    },
    compoundVariants: [{ variant: ["ghost", "link", "outline", "destructive-outline"], className: "disabled:bg-transparent" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  /** Render the child element (a link, a router Link) with button styles. */
  asChild?: boolean;
  /** Shows a spinner, sets aria-busy and blocks clicks. */
  loading?: boolean;
}

export function Button({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "primary"}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Spinner aria-hidden />}
          {children}
        </>
      )}
    </Comp>
  );
}
