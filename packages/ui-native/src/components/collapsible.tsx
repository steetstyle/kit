import * as CollapsiblePrimitive from "@rn-primitives/collapsible";
import { Platform } from "react-native";
import { cssInterop } from "react-native-css-interop";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(CollapsiblePrimitive.Root, { className: { target: "style" } });
cssInterop(CollapsiblePrimitive.Trigger, { className: { target: "style" } });
// On web the content is a Radix DOM element that sets CSS variables in style; it takes className as is.
if (Platform.OS !== "web") cssInterop(CollapsiblePrimitive.Content, { className: { target: "style" } });

/** Show and hide one region; style the trigger with Button (asChild). For several sections use Accordion. */
export const Collapsible = CollapsiblePrimitive.Root;
export const CollapsibleTrigger = CollapsiblePrimitive.Trigger;
export const CollapsibleContent = CollapsiblePrimitive.Content;
