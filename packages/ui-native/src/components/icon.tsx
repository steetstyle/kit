import type { LucideIcon, LucideProps } from "lucide-react-native";
import { cssInterop } from "nativewind";
import * as React from "react";
import { cn } from "../lib/utils";
import { TextClassContext } from "./text";

/** Default classes for icons inside a component (e.g. 20px icons in sidebar rows); className on the Icon still wins. */
export const IconClassContext = React.createContext<string | undefined>(undefined);

/**
 * A lucide icon that reads className: text-* becomes its colour, size-* its size.
 * <Icon as={CheckIcon} className="size-icon-md text-on-surface-positive" />
 */
export function Icon({ as: IconComponent, className, ...props }: LucideProps & { as: LucideIcon; className?: string }) {
  const fromParent = React.useContext(TextClassContext);
  const iconDefaults = React.useContext(IconClassContext);
  const Styled = React.useMemo(() => {
    cssInterop(IconComponent, {
      className: { target: "style", nativeStyleToProp: { height: "size", width: "size", color: "color" } },
    });
    return IconComponent;
  }, [IconComponent]);
  return <Styled className={cn("size-icon-md text-on-surface", fromParent, iconDefaults, className)} {...props} />;
}
