import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";

export const buttonGroupVariants = cva("flex-row self-start", {
  variants: { orientation: { horizontal: "flex-row", vertical: "flex-col" } },
  defaultVariants: { orientation: "horizontal" },
});

// Native has no child selectors, so each button gets its joined corners here.
const JOIN = {
  horizontal: { notFirst: "-ml-px rounded-l-none", notLast: "rounded-r-none" },
  vertical: { notFirst: "-mt-px rounded-t-none", notLast: "rounded-b-none" },
} as const;

/** Joins related buttons (outline or secondary) into one control. Give it an aria-label. */
export function ButtonGroup({ className, orientation, children, ...props }: React.ComponentProps<typeof View> & VariantProps<typeof buttonGroupVariants>) {
  const join = JOIN[orientation ?? "horizontal"];
  const items = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<{ className?: string }>[];
  return (
    <View role="group" className={cn(buttonGroupVariants({ orientation }), className)} {...props}>
      {items.map((child, i) =>
        React.cloneElement(child, {
          className: cn(child.props.className, i > 0 && join.notFirst, i < items.length - 1 && join.notLast),
        }),
      )}
    </View>
  );
}
