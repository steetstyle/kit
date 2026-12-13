import * as DialogPrimitive from "@rn-primitives/dialog";
import { cssInterop } from "react-native-css-interop";
import * as React from "react";
import { Platform, View, type ViewStyle } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { cn } from "../lib/utils";
import { Text, TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(DialogPrimitive.Overlay, { className: { target: "style" } });
cssInterop(DialogPrimitive.Content, { className: { target: "style" } });

type Direction = "top" | "bottom" | "left" | "right";
const DirectionContext = React.createContext<Direction>("bottom");

export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;
export const DrawerPortal = DialogPrimitive.Portal;

/** Panel docked to an edge. On phones it has no drag gesture: close it with DrawerClose or by tapping outside. */
export function Drawer({ direction = "bottom", ...props }: React.ComponentProps<typeof DialogPrimitive.Root> & { direction?: Direction }) {
  return (
    <DirectionContext.Provider value={direction}>
      <DialogPrimitive.Root {...props} />
    </DirectionContext.Provider>
  );
}

const OVERLAY: Record<Direction, string> = {
  bottom: "justify-end",
  top: "justify-start",
  // The panel places itself (self-start / self-end): on iOS the pressable overlay ignored flex-row.
  left: "justify-start",
  right: "justify-start",
};

const PANEL: Record<Direction, string> = {
  bottom: "w-full max-h-4/5 rounded-t-xl border-t border-line",
  top: "w-full max-h-4/5 rounded-b-xl border-b border-line",
  // A percentage width would be taken from the shrink-wrapped portal wrapper, so side drawers use a fixed width.
  left: "h-full w-72 max-w-full self-start border-r border-line",
  right: "h-full w-72 max-w-full self-end border-l border-line",
};

export function DrawerOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  const direction = React.useContext(DirectionContext);
  return <DialogPrimitive.Overlay className={cn("absolute inset-0 z-50 bg-scrim", OVERLAY[direction], Platform.OS === "web" && "fixed", className)} {...props} />;
}

/** Keeps panel content out of the status bar and home indicator. Without a SafeAreaProvider it adds nothing. */
function useEdgePadding(direction: Direction): ViewStyle | undefined {
  const insets = React.useContext(SafeAreaInsetsContext);
  if (!insets || Platform.OS === "web") return undefined;
  return {
    paddingTop: direction === "bottom" ? 0 : insets.top,
    paddingBottom: direction === "top" ? 0 : insets.bottom,
    paddingLeft: direction === "right" ? 0 : insets.left,
    paddingRight: direction === "left" ? 0 : insets.right,
  };
}

export function DrawerContent({ className, children, style, ...props }: React.ComponentProps<typeof DialogPrimitive.Content>) {
  const direction = React.useContext(DirectionContext);
  const edges = useEdgePadding(direction);
  return (
    <DialogPrimitive.Portal>
      <DrawerOverlay>
        <TextClassContext.Provider value="text-on-surface">
          <DialogPrimitive.Content className={cn("bg-surface-1 shadow-modal", PANEL[direction], className)} style={edges ? [edges, style as ViewStyle] : style} {...props}>
            {direction === "bottom" ? <View className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-neutral-mark" /> : null}
            {children}
          </DialogPrimitive.Content>
        </TextClassContext.Provider>
      </DrawerOverlay>
    </DialogPrimitive.Portal>
  );
}

export function DrawerHeader({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("gap-1 p-inset-dialog", className)} {...props} />;
}

export function DrawerFooter({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("mt-auto gap-2 p-inset-dialog", className)} {...props} />;
}

export function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title asChild>
      <Text variant="h2" className={className} {...(props as React.ComponentProps<typeof Text>)} />
    </DialogPrimitive.Title>
  );
}

export function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description asChild>
      <Text className={cn("text-on-surface-subtle", className)} {...(props as React.ComponentProps<typeof Text>)} />
    </DialogPrimitive.Description>
  );
}
