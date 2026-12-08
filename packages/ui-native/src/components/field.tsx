import * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";
import { Label } from "./label";
import { Text } from "./text";

export interface FieldProps extends React.ComponentProps<typeof View> {
  label?: string;
  description?: string;
  error?: string;
  required?: boolean;
  /** One control (Input, Textarea, Select …); receives nativeID, aria-labelledby and invalid. */
  children: React.ReactElement<Record<string, unknown>>;
}

/** Label + control + description + error, linked for screen readers. Same props as the web Field. */
export function Field({ label, description, error, required, children, className, ...props }: FieldProps) {
  const id = React.useId();
  return (
    <View className={cn("gap-1.5", className)} {...props}>
      {label && (
        <Label nativeID={`${id}-label`}>
          {label}
          {required ? <Text className="text-on-surface-negative"> *</Text> : null}
        </Label>
      )}
      {React.cloneElement(children, {
        nativeID: id,
        "aria-labelledby": label ? `${id}-label` : undefined,
        invalid: error ? true : undefined,
      })}
      {description && <Text variant="caption">{description}</Text>}
      {error && (
        <Text variant="caption" role="alert" className="text-on-surface-negative">
          {error}
        </Text>
      )}
    </View>
  );
}
