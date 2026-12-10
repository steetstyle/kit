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

/** Focus ring for react-native-web; native platforms show their own focus. */
export const focusRing = "web:outline-none web:focus-visible:outline-2 web:focus-visible:outline-offset-2 web:focus-visible:outline-line-focus";
