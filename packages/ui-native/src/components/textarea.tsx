import type * as React from "react";
import { TextInput } from "react-native";
import { useFontFamily } from "../lib/fonts";
import { cn } from "../lib/utils";
import { inputClasses, type InputProps } from "./input";

export function Textarea({ className, invalid, numberOfLines = 4, editable = true, style, ...props }: InputProps) {
  const fontFamily = useFontFamily("sans");
  return (
    <TextInput
      style={fontFamily ? [{ fontFamily }, style] : style}
      multiline
      numberOfLines={numberOfLines}
      textAlignVertical="top"
      aria-invalid={invalid || undefined}
      editable={editable}
      className={cn(inputClasses, "min-h-20 py-2", invalid && "border-line-negative", !editable && "bg-disabled text-on-disabled", className)}
      {...props}
    />
  );
}
