import * as HoverCardPrimitive from "@rn-primitives/hover-card";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { Platform } from "react-native";
import { cn } from "../lib/utils";
import { TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(HoverCardPrimitive.Content, { className: { target: "style" } });

/** Preview card. On touch screens it opens with a press on the trigger; never keep information only here. */
export const HoverCard = HoverCardPrimitive.Root;
export const HoverCardTrigger = HoverCardPrimitive.Trigger;

export function HoverCardContent({ className, align = "center", sideOffset = 4, ...props }: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal>
      <HoverCardPrimitive.Overlay style={Platform.OS !== "web" ? { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 } : undefined}>
        <TextClassContext.Provider value="text-body-md text-on-surface">
          <HoverCardPrimitive.Content
            align={align}
            sideOffset={sideOffset}
            className={cn("z-50 w-64 rounded-md bg-surface-popover p-4 shadow-overlay", className)}
            {...props}
          />
        </TextClassContext.Provider>
      </HoverCardPrimitive.Overlay>
    </HoverCardPrimitive.Portal>
  );
}
