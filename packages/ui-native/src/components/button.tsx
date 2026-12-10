import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { Pressable } from "react-native";
import { cn, focusRing } from "../lib/utils";
import { Spinner } from "./spinner";
import { TextClassContext } from "./text";

export const buttonVariants = cva(
  cn("group flex-row items-center justify-center gap-2 rounded-md", focusRing, "web:transition-colors web:select-none"),
  {
    variants: {
      variant: {
        primary: "bg-brand active:bg-brand-pressed web:hover:bg-brand-hover",
        secondary: "bg-neutral-subtle active:opacity-80 web:hover:opacity-90",
        outline: "border border-line-control bg-transparent active:bg-overlay-pressed web:hover:bg-overlay-hover",
        ghost: "bg-transparent active:bg-overlay-pressed web:hover:bg-overlay-hover",
        destructive: "bg-negative active:bg-negative-pressed web:hover:bg-negative-hover",
        "destructive-outline": "border border-line-negative bg-transparent active:bg-overlay-negative-pressed web:hover:bg-overlay-negative-hover",
        link: "bg-transparent px-0",
      },
      size: {
        xs: "h-control-xs gap-1 rounded-sm px-2",
        sm: "h-control-sm gap-1.5 px-3",
        md: "h-control-md px-inset-control",
        lg: "h-control-lg px-5",
        "icon-xs": "size-control-xs rounded-sm",
        "icon-sm": "size-control-sm",
        icon: "size-control-md",
        "icon-lg": "size-control-lg",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export const buttonTextVariants = cva("text-label font-medium", {
  variants: {
    variant: {
      primary: "text-on-brand",
      secondary: "text-on-surface",
      outline: "text-on-surface",
      ghost: "text-on-surface",
      destructive: "text-on-negative",
      "destructive-outline": "text-on-surface-negative",
      link: "text-on-surface-brand web:group-hover:underline",
    },
    size: { xs: "text-caption", sm: "", md: "", lg: "", "icon-xs": "", "icon-sm": "", icon: "", "icon-lg": "" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

export interface ButtonProps extends React.ComponentProps<typeof Pressable>, VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

/** Same variants and sizes as the web Button. Put <Text> and <Icon> inside; they take the right colour. */
export function Button({ className, variant, size, loading = false, disabled, children, ...props }: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <TextClassContext.Provider value={cn(buttonTextVariants({ variant, size }), isDisabled && "text-on-disabled")}>
      <Pressable
        role="button"
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        disabled={isDisabled}
        className={cn(
          buttonVariants({ variant, size }),
          isDisabled && "border-line-disabled bg-disabled web:pointer-events-none",
          isDisabled && ["ghost", "link", "outline", "destructive-outline"].includes(variant ?? "") && "bg-transparent",
          className,
        )}
        {...props}
      >
        {(state) => (
          <>
            {loading && <Spinner size="small" className="text-on-disabled" />}
            {typeof children === "function" ? children(state) : children}
          </>
        )}
      </Pressable>
    </TextClassContext.Provider>
  );
}
