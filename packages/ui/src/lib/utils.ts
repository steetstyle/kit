import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Text styles and shadows are custom; without this, tailwind-merge would read
// "text-body-md" as a colour and drop it next to "text-on-surface".
// Keep in sync with typography / roles.shadow in @kit/tokens (checked by scripts/utils.test.mjs).
export const TEXT_STYLES = ["display", "heading-lg", "heading-md", "heading-sm", "body-lg", "reading", "body-md", "label", "caption", "code"] as const;
export const SHADOWS = ["raised", "overlay", "modal"] as const;

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: [...TEXT_STYLES] }],
      shadow: [{ shadow: [...SHADOWS] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Shared focus ring: 2px, 2px offset, line-focus. */
export const focusRing = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus";

/** State layer over a filled element (secondary button, selected row): hover / pressed tint without a token per fill. */
export const stateLayer =
  "after:pointer-events-none after:absolute after:inset-0 after:rounded-md hover:after:bg-overlay-hover active:after:bg-overlay-pressed";
