import * as PopoverPrimitive from "@rn-primitives/popover";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { Platform } from "react-native";
import { cn, SCREEN_INSETS } from "../lib/utils";
import { TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(PopoverPrimitive.Content, { className: { target: "style" } });

// On the web the overlay is a positioned layer in <body>: without a z-index it would sit under an open dialog (z-50).
const ABOVE_DIALOGS = { zIndex: 50 };

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export function PopoverContent({ className, align = "center", sideOffset = 4, ...props }: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Overlay style={Platform.OS !== "web" ? { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 } : ABOVE_DIALOGS}>
        <TextClassContext.Provider value="text-on-surface">
          <PopoverPrimitive.Content
            insets={SCREEN_INSETS}
            align={align}
            sideOffset={sideOffset}
            className={cn("z-50 w-72 rounded-md bg-surface-popover p-4 shadow-overlay native:border native:border-line", className)}
            {...props}
          />
        </TextClassContext.Provider>
      </PopoverPrimitive.Overlay>
    </PopoverPrimitive.Portal>
  );
}
