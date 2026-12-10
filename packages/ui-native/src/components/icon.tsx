import type { LucideIcon, LucideProps } from "lucide-react-native";
import { cssInterop } from "nativewind";
import * as React from "react";
import { Platform, View } from "react-native";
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
  const classes = cn("size-icon-md text-on-surface", fromParent, iconDefaults, className);
  if (Platform.OS !== "web") return <Styled className={classes} {...props} />;
  // lucide copies the svg's props onto every shape inside it; on the web a size class on a <rect> or <circle> overrides
  // its geometry (a mic drawn as a square). The box takes size and position; the svg keeps only colour classes.
  const paint = classes
    .split(/\s+/)
    .filter((c) => /^(text|fill|stroke)-/.test(c))
    .join(" ");
  return (
    <View aria-hidden={props["aria-label"] ? undefined : true} className={cn("items-center justify-center", classes)}>
      <Styled className={paint} size="100%" {...props} />
    </View>
  );
}
