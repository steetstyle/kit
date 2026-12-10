import type * as React from "react";
import { TextInput } from "react-native";
import { useFontFamily } from "../lib/fonts";
import { cn } from "../lib/utils";

export const inputClasses = cn(
  "w-full min-w-0 rounded-md border border-line-input bg-surface-1 px-inset-control text-body-md text-on-surface",
  "placeholder:text-on-surface-subtlest",
  "web:outline-none web:focus-visible:border-line-focus web:hover:border-line-control",
);

export interface InputProps extends React.ComponentProps<typeof TextInput> {
  invalid?: boolean;
}

export function Input({ className, invalid, editable = true, style, ...props }: InputProps) {
  const fontFamily = useFontFamily("sans");
  return (
    <TextInput
      style={fontFamily ? [{ fontFamily }, style] : style}
      aria-invalid={invalid || undefined}
      editable={editable}
      className={cn(
        inputClasses,
        "h-control-md",
        invalid && "border-line-negative",
        !editable && "border-line-disabled bg-disabled text-on-disabled",
        className,
      )}
      {...props}
    />
  );
}
