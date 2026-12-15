// Kit's app functions on React Native, done with Kit itself: toasts as Kit Alerts at the bottom of the screen
// (Kit native has no toast component), announcements through the screen reader, the system share sheet, colour mode
// and density through Kit's ThemeProvider, the sidebar through Kit's SidebarProvider. Pages need the app's router
// (navigate / goBack props); the clipboard needs a native module, so the app adds copyText itself
// (functions={{ copyText: ({ text }) => Clipboard.setStringAsync(String(text)) }}).
import { Alert, AlertDescription, AlertTitle, useSidebar, useTheme } from "@kit/ui-native";
import * as React from "react";
import { AccessibilityInfo, Linking, Share, View } from "react-native";
import { ExpressionError } from "../core/functions.ts";
import { makeA2uiProvider, type A2uiBuiltins, type A2uiConnections } from "../react/provider.tsx";

type Tone = "neutral" | "positive" | "warning" | "negative" | "info";
interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone: Tone;
}
const text = (v: unknown) => (v === undefined || v === null ? undefined : String(v));
let nextId = 0;

function Toasts({ items }: { items: ToastItem[] }) {
  if (!items.length) return null;
  return (
    // Above the home indicator; touches pass through to the page around the toasts.
    <View pointerEvents="box-none" className="absolute inset-x-4 bottom-12 gap-2">
      {items.map((t) => (
        <Alert key={t.id} tone={t.tone} className="shadow-overlay">
          <AlertTitle>{t.title}</AlertTitle>
          {t.description ? <AlertDescription>{t.description}</AlertDescription> : null}
        </Alert>
      ))}
    </View>
  );
}

function useNativeBuiltins({ navigate, goBack }: A2uiConnections): A2uiBuiltins {
  const theme = useTheme({ optional: true });
  const sidebar = useSidebar({ optional: true });
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const runs: A2uiBuiltins["runs"] = {
    showToast: ({ title, description, tone }) => {
      const t: ToastItem = { id: ++nextId, title: String(title), description: text(description), tone: (tone as Tone) ?? "neutral" };
      setToasts((list) => [...list.slice(-2), t]);
      setTimeout(() => setToasts((list) => list.filter((x) => x.id !== t.id)), 4000);
      // Warning and negative Alerts are read as alerts; the others are announced here.
      if (t.tone !== "warning" && t.tone !== "negative") AccessibilityInfo.announceForAccessibility([t.title, t.description].filter(Boolean).join(". "));
    },
    announce: ({ text: words }) => AccessibilityInfo.announceForAccessibility(String(words)),
    share: ({ title, text: body, url }) => {
      if (!body && !url) throw new ExpressionError("share needs text or url.");
      void Share.share({ title: text(title), message: [text(body), text(url)].filter(Boolean).join("\n"), url: text(url) }).catch(() => undefined);
    },
    ...(theme && {
      setColorMode: ({ mode }) => theme.setMode(mode as "light" | "dark" | "system"),
      setDensity: ({ density }) => theme.setDensity(density as "compact" | "comfortable" | "touch"),
    }),
    ...(sidebar && {
      openSidebar: () => (sidebar.isMobile ? sidebar.setOpenMobile(true) : sidebar.setOpen(true)),
      closeSidebar: () => (sidebar.isMobile ? sidebar.setOpenMobile(false) : sidebar.setOpen(false)),
      toggleSidebar: () => sidebar.toggleSidebar(),
    }),
    ...(navigate && {
      navigate: ({ to }) => {
        const path = String(to);
        if (!path.startsWith("/") || path.startsWith("//")) throw new ExpressionError(`navigate takes an app path such as /siparisler, not "${path}".`);
        navigate(path);
      },
    }),
    ...(goBack && { goBack: () => goBack() }),
  };
  return { runs, openUrl: (url) => void Linking.openURL(url), overlay: <Toasts items={toasts} /> };
}

function Shell({ children, overlay }: { children: React.ReactNode; overlay?: React.ReactNode }) {
  return (
    <View className="flex-1">
      {children}
      {overlay}
    </View>
  );
}

/**
 * Plugs an app into A2UI (native). Put it inside Kit's ThemeProvider (and SidebarProvider, if the app has one), near
 * the root: it fills its parent and draws toasts at the bottom. Give `navigate` / `goBack` from the app's router.
 */
export const A2uiProvider = makeA2uiProvider(useNativeBuiltins, Shell);
