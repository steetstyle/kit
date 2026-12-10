// Pure (no React Native import) so scripts/font-stack.test.mjs can run it under Node.

/** Families every iOS device has; other named families must be loaded with expo-font and passed to ThemeProvider `fontFamilies`. */
const IOS_SYSTEM = new Set(["Georgia", "Times New Roman", "Palatino", "Baskerville", "Didot", "Menlo", "Courier", "Courier New", "Helvetica", "Helvetica Neue", "Avenir", "Avenir Next", "Arial", "Verdana"]);
const GENERIC: Record<string, { ios?: string; android?: string }> = {
  "ui-serif": { ios: "Georgia", android: "serif" },
  serif: { ios: "Georgia", android: "serif" },
  "ui-monospace": { ios: "Menlo", android: "monospace" },
  monospace: { ios: "Menlo", android: "monospace" },
  "ui-sans-serif": {},
  "sans-serif": {},
  "system-ui": {},
};

/**
 * A CSS font stack ("ui-serif, Georgia, serif") as React Native can use it: the whole stack on web; on iOS and Android
 * the first family the device has (a loaded family, an iOS system family, or the platform's serif / monospace).
 * Undefined means the system font.
 */
export function resolveFontStack(stack: string | undefined, loaded: readonly string[], os: string): string | undefined {
  if (!stack) return undefined;
  if (os === "web") return stack;
  for (const raw of stack.split(",")) {
    const family = raw.trim().replace(/^["']|["']$/g, "");
    if (loaded.includes(family)) return family;
    if (os === "ios" && IOS_SYSTEM.has(family)) return family;
    const generic = GENERIC[family];
    if (generic) return os === "ios" ? generic.ios : os === "android" ? generic.android : undefined;
  }
  return undefined;
}

