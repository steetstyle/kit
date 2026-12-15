// Kit's app functions on the web, done with Kit itself: toasts through the app's <Toaster />, announcements through a
// live region, the clipboard and share sheet of the browser, colour mode and density through Kit's ThemeProvider,
// the sidebar through Kit's SidebarProvider, pages through the browser (or the app's router, when it gives one).
// A function is offered only when it can work here: no SidebarProvider, no sidebar functions.
import { toast, useSidebar, useTheme } from "@kit/ui";
import * as React from "react";
import { ExpressionError } from "../core/functions.ts";
import { makeA2uiProvider, type A2uiBuiltins, type A2uiConnections } from "../react/provider.tsx";

type Tone = "neutral" | "positive" | "warning" | "negative" | "info";
const TOAST = { neutral: toast, info: toast.info, positive: toast.success, warning: toast.warning, negative: toast.error } as const;
const text = (v: unknown) => (v === undefined || v === null ? undefined : String(v));
/** An app path (/siparisler), not another site: navigate never leaves the app. */
const appPath = (to: unknown) => {
  const path = String(to);
  if (!path.startsWith("/") || path.startsWith("//")) throw new ExpressionError(`navigate takes an app path such as /siparisler, not "${path}".`);
  return path;
};

function useWebBuiltins({ navigate, goBack }: A2uiConnections): A2uiBuiltins {
  const theme = useTheme({ optional: true });
  const sidebar = useSidebar({ optional: true });
  const [announcement, setAnnouncement] = React.useState("");
  const browser = typeof window !== "undefined";
  const clipboard = browser && !!navigator.clipboard?.writeText;
  const canShare = browser && typeof navigator.share === "function";

  const runs: A2uiBuiltins["runs"] = {
    showToast: ({ title, description, tone }) => TOAST[(tone as Tone) ?? "neutral"](String(title), { description: text(description) }),
    // Cleared first, so the same words twice are read twice.
    announce: ({ text: words }) => {
      setAnnouncement("");
      setTimeout(() => setAnnouncement(String(words)), 50);
    },
    ...(clipboard && {
      copyText: ({ text: value, confirmation }) =>
        void navigator.clipboard.writeText(String(value)).then(
          () => confirmation && toast.success(String(confirmation)),
          () => toast.error("Could not copy"),
        ),
    }),
    ...(canShare && {
      share: ({ title, text: body, url }) => {
        if (!body && !url) throw new ExpressionError("share needs text or url.");
        void navigator.share({ title: text(title), text: text(body), url: text(url) }).catch(() => undefined);
      },
    }),
    ...(theme && {
      setColorMode: ({ mode }) => theme.setMode(mode as "light" | "dark" | "system"),
      setDensity: ({ density }) => theme.setDensity(density as "compact" | "comfortable" | "touch"),
    }),
    ...(sidebar && {
      openSidebar: () => (sidebar.isMobile ? sidebar.setOpenMobile(true) : sidebar.setOpen(true)),
      closeSidebar: () => (sidebar.isMobile ? sidebar.setOpenMobile(false) : sidebar.setOpen(false)),
      toggleSidebar: () => sidebar.toggleSidebar(),
    }),
    ...(browser && {
      navigate: ({ to }) => (navigate ? navigate(appPath(to)) : window.location.assign(appPath(to))),
      goBack: () => (goBack ? goBack() : window.history.back()),
    }),
  };
  return {
    runs,
    openUrl: (url) => window.open(url, "_blank", "noopener,noreferrer"),
    overlay: (
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    ),
  };
}

function Shell({ children, overlay }: { children: React.ReactNode; overlay?: React.ReactNode }) {
  return (
    <>
      {children}
      {overlay}
    </>
  );
}

/**
 * Plugs an app into A2UI (web). Put it inside Kit's ThemeProvider (and SidebarProvider, if the app has one) and next
 * to the app's <Toaster />. Kit's functions then work without code; add the app's own with `functions` or
 * useA2uiFunctions(), its own components with `components`.
 */
export const A2uiProvider = makeA2uiProvider(useWebBuiltins, Shell);
