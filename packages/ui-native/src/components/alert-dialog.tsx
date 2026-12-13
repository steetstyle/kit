import * as AlertDialogPrimitive from "@rn-primitives/alert-dialog";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { Platform, View } from "react-native";
import { AvoidKeyboard } from "../lib/avoid-keyboard";
import { cn } from "../lib/utils";
import { buttonTextVariants, buttonVariants } from "./button";
import { Text, TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
// On web the overlay and content are Radix DOM elements that set pointer-events in style; they take className as is.
if (Platform.OS !== "web") {
  cssInterop(AlertDialogPrimitive.Overlay, { className: { target: "style" } });
  cssInterop(AlertDialogPrimitive.Content, { className: { target: "style" } });
}
cssInterop(AlertDialogPrimitive.Action, { className: { target: "style" } });
cssInterop(AlertDialogPrimitive.Cancel, { className: { target: "style" } });

/** A dialog that asks for a decision: no × button; Cancel (or the back button) closes it. */
export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

const WIDTHS = { sm: "max-w-dialog-sm", md: "max-w-dialog-md" } as const;

export function AlertDialogContent({
  className,
  size = "sm",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content> & {
  size?: keyof typeof WIDTHS;
}) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay
        className={cn(
          "absolute inset-0 z-50 items-center justify-center bg-scrim p-4",
          Platform.OS === "web" && "fixed",
        )}
      >
        <AvoidKeyboard>
          <TextClassContext.Provider value="text-on-surface">
            <AlertDialogPrimitive.Content
              className={cn(
                "w-full gap-stack-form rounded-xl bg-surface-1 p-inset-dialog shadow-modal",
                WIDTHS[size],
                className,
              )}
              {...props}
            />
          </TextClassContext.Provider>
        </AvoidKeyboard>
      </AlertDialogPrimitive.Overlay>
    </AlertDialogPrimitive.Portal>
  );
}

export function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<typeof View>) {
  return <View className={cn("gap-1", className)} {...props} />;
}

export function AlertDialogFooter({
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

export function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title asChild>
      <Text
        variant="h2"
        className={className}
        {...(props as React.ComponentProps<typeof Text>)}
      />
    </AlertDialogPrimitive.Title>
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description asChild>
      <Text
        className={cn("text-on-surface-subtle", className)}
        {...(props as React.ComponentProps<typeof Text>)}
      />
    </AlertDialogPrimitive.Description>
  );
}

/** The confirming button; `variant="destructive"` for delete-like actions. Put <Text> inside. */
export function AlertDialogAction({
  className,
  variant = "primary",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action> & {
  variant?: "primary" | "destructive";
}) {
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant })}>
      <AlertDialogPrimitive.Action
        className={cn(buttonVariants({ variant }), className)}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export function AlertDialogCancel({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel>) {
  return (
    <TextClassContext.Provider
      value={buttonTextVariants({ variant: "outline" })}
    >
      <AlertDialogPrimitive.Cancel
        className={cn(buttonVariants({ variant: "outline" }), className)}
        {...props}
      />
    </TextClassContext.Provider>
  );
}
