import * as DialogPrimitive from "@rn-primitives/dialog";
import { XIcon } from "lucide-react-native";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { Platform, View } from "react-native";
import { AvoidKeyboard } from "../lib/avoid-keyboard";
import { cn } from "../lib/utils";
import { Icon } from "./icon";
import { Text, TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(DialogPrimitive.Overlay, { className: { target: "style" } });
cssInterop(DialogPrimitive.Content, { className: { target: "style" } });
cssInterop(DialogPrimitive.Close, { className: { target: "style" } });

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

const WIDTHS = {
  sm: "max-w-dialog-sm",
  md: "max-w-dialog-md",
  lg: "max-w-dialog-lg",
} as const;

export function DialogContent({
  className,
  children,
  size = "md",
  hideClose = false,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  size?: keyof typeof WIDTHS;
  hideClose?: boolean;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn(
          "absolute inset-0 z-50 items-center justify-center bg-scrim p-4",
          Platform.OS === "web" && "fixed",
        )}
      >
        <AvoidKeyboard>
          <TextClassContext.Provider value="text-on-surface">
            <DialogPrimitive.Content
              className={cn(
                "w-full gap-stack-form rounded-xl bg-surface-1 p-inset-dialog shadow-modal",
                WIDTHS[size],
                className,
              )}
              {...props}
            >
              {children}
              {!hideClose && (
                <DialogPrimitive.Close
                  hitSlop={8}
                  aria-label="Close"
                  className="absolute top-3 right-3 size-control-sm items-center justify-center rounded-md active:bg-overlay-pressed"
                >
                  <Icon as={XIcon} className="text-on-surface-subtle" />
                </DialogPrimitive.Close>
              )}
            </DialogPrimitive.Content>
          </TextClassContext.Provider>
        </AvoidKeyboard>
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({
  className,
  ...props
}: React.ComponentProps<typeof View>) {
  return <View className={cn("gap-1 pr-8", className)} {...props} />;
}

export function DialogFooter({
  className,
  ...props
}: React.ComponentProps<typeof View>) {
  return (
    <View
      className={cn(
        "flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title asChild>
      <Text
        variant="h2"
        className={className}
        {...(props as React.ComponentProps<typeof Text>)}
      />
    </DialogPrimitive.Title>
  );
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description asChild>
      <Text
        className={cn("text-on-surface-subtle", className)}
        {...(props as React.ComponentProps<typeof Text>)}
      />
    </DialogPrimitive.Description>
  );
}
