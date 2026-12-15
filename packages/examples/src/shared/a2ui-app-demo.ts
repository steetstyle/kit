import { createAppFunctions, type AppFunction } from "@kit/a2ui/core";
import * as React from "react";

/**
 * A small app for the "App functions" case: the agent's calls change this state, and the web and native hosts draw it
 * (sidebar, command palette, message box, page, cart, toasts). It shows both kinds of functions: Kit's (showToast,
 * openSidebar…) and the app's own (highlightOrder runs when sent, addToCart waits for a press).
 */
export interface DemoToast {
  id: number;
  title: string;
  description?: string;
  tone: "neutral" | "positive" | "warning" | "negative" | "info";
}
export interface DemoAppState {
  sidebar: boolean;
  /** The command palette's search, or null when it is closed. */
  command: string | null;
  draft: string;
  sent: string[];
  page: string;
  cart: string[];
  highlighted: string | null;
}

export const DEMO_PAGES: { path: string; label: string }[] = [
  { path: "/", label: "Ana sayfa" },
  { path: "/siparisler", label: "Siparişler" },
  { path: "/urunler", label: "Ürünler" },
  { path: "/ayarlar", label: "Ayarlar" },
];
export const DEMO_ORDERS = [
  { id: "1041", title: "Keten örtü", when: "Dün" },
  { id: "1042", title: "Seramik kupa (2 adet)", when: "Bugün" },
  { id: "1043", title: "Zeytinyağlı sabun", when: "Bugün" },
];

const INITIAL: DemoAppState = { sidebar: false, command: null, draft: "", sent: [], page: "/", cart: [], highlighted: null };

/** State and app functions for a host; `toast` is the platform's (sonner on web, a banner on native). */
export function useDemoApp(toast: (t: DemoToast) => void) {
  const [state, setState] = React.useState(INITIAL);
  const toastRef = React.useRef(toast);
  toastRef.current = toast;
  const set = React.useCallback((patch: Partial<DemoAppState>) => setState((s) => ({ ...s, ...patch })), []);
  const functions: Record<string, AppFunction> = React.useMemo(() => {
    let id = 0;
    const say = (title: string, tone: DemoToast["tone"] = "neutral", description?: string) => toastRef.current({ id: ++id, title, tone, description });
    return createAppFunctions({
      showToast: ({ title, description, tone }) => say(String(title), (tone as DemoToast["tone"]) ?? "neutral", description as string | undefined),
      openSidebar: () => setState((s) => ({ ...s, sidebar: true })),
      closeSidebar: () => setState((s) => ({ ...s, sidebar: false })),
      openCommand: ({ query }) => setState((s) => ({ ...s, command: String(query ?? "") })),
      prefillChat: ({ text }) => setState((s) => ({ ...s, draft: String(text) })),
      sendChatMessage: ({ text }) => setState((s) => ({ ...s, sent: [...s.sent, String(text)], draft: "" })),
      navigate: ({ to }) => {
        const page = DEMO_PAGES.find((p) => p.path === to);
        if (page) setState((s) => ({ ...s, page: page.path }));
        else say(`Bu sayfa yok: ${String(to)}`, "warning");
      },
      // The app's own functions: it gives the spec and decides when each may run.
      highlightOrder: {
        description: "Highlights an order in the app's order list.",
        args: { order: { type: "string", required: true, description: "Order number, such as 1042." } },
        when: "immediate",
        run: ({ order }) => setState((s) => ({ ...s, highlighted: String(order) })),
      },
      addToCart: {
        description: "Adds a product to the user's cart.",
        args: { sku: { type: "string", required: true, description: "Product code." }, name: { type: "string", description: "Product name to show." } },
        run: ({ sku, name }) => {
          setState((s) => ({ ...s, cart: [...s.cart, String(sku)] }));
          say(`${String(name ?? sku)} sepete eklendi`, "positive");
        },
      },
    });
  }, []);
  return { state, set, functions };
}

export const demoPageLabel = (path: string) => DEMO_PAGES.find((p) => p.path === path)?.label ?? path;
