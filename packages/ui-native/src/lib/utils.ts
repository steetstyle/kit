import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Text styles and shadows are custom; without this, tailwind-merge would read
// "text-body-md" as a colour and drop it next to "text-on-surface".
// Keep in sync with typography / roles.shadow in @kit/tokens (checked by scripts/utils.test.mjs).
export const TEXT_STYLES = ["display", "display-sm", "heading-lg", "heading-md", "heading-sm", "body-lg", "reading", "message", "body-md", "label", "caption", "footnote", "code"] as const;
export const SHADOWS = ["raised", "overlay", "modal", "float"] as const;
// Icon and control sizes are tokens too, so "[&>svg]:size-icon-lg" replaces a component's "[&>svg]:size-icon-md".
const SIZES = ["icon-sm", "icon-md", "icon-lg", "icon-xl", "control-xs", "control-sm", "control-md", "control-lg", "control-xl"];
// Density spacings, so "p-0" replaces a component's "p-inset-dialog" and "gap-0" its "gap-stack-form".
const SPACINGS = ["inset-card", "inset-control", "inset-dialog", "stack-form", "stack-page"];

const twMerge = extendTailwindMerge({
  extend: {
    theme: { spacing: SPACINGS },
    classGroups: {
      "font-size": [{ text: [...TEXT_STYLES] }],
      shadow: [{ shadow: [...SHADOWS] }],
      size: [{ size: SIZES }],
      h: [{ h: SIZES }],
      w: [{ w: SIZES }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Focus ring for react-native-web; native platforms show their own focus. */
export const focusRing = "web:outline-none web:focus-visible:outline-2 web:focus-visible:outline-offset-2 web:focus-visible:outline-line-focus";

/** Distance positioned overlays (popover, menus, select) keep from the screen edge on native, as collisionPadding on web. */
export const SCREEN_INSETS = { top: 12, bottom: 12, left: 12, right: 12 } as const;
