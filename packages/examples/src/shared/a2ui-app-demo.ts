import type { AppComponentSpec, AppFunctionInput } from "@kit/a2ui/core";
import * as React from "react";

/**
 * A small store app for the "App" case. Kit's functions (showToast, announce, colour mode…) come built in with
 * A2uiProvider; this app adds what only it has: its sidebar drawer, command palette and message box, an order list
 * (highlightOrder runs as soon as the agent sends it), a cart (addToCart, registered by the panel while it is shown)
 * and its own component, OrderStatus. The web and native hosts draw the same state.
 */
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

export const demoPageLabel = (path: string) => DEMO_PAGES.find((p) => p.path === path)?.label ?? path;

/** The demo's state, the functions it gives A2uiProvider, and its router connection. */
export function useDemoApp() {
  const [state, setState] = React.useState(INITIAL);
  const set = React.useCallback((patch: Partial<DemoAppState>) => setState((s) => ({ ...s, ...patch })), []);
  const functions = React.useMemo<Record<string, AppFunctionInput>>(
    () => ({
      // Kit's names with the app's own implementation: this app's sidebar is a drawer, not Kit's SidebarProvider.
      openSidebar: () => setState((s) => ({ ...s, sidebar: true })),
      closeSidebar: () => setState((s) => ({ ...s, sidebar: false })),
      toggleSidebar: () => setState((s) => ({ ...s, sidebar: !s.sidebar })),
      // Kit functions Kit cannot do alone: the app's palette and message box.
      openCommand: ({ query }) => setState((s) => ({ ...s, command: String(query ?? "") })),
      prefillChat: ({ text }) => setState((s) => ({ ...s, draft: String(text) })),
      sendChatMessage: ({ text }) => setState((s) => ({ ...s, sent: [...s.sent, String(text)], draft: "" })),
      // The app's own: it gives the spec and decides when it may run.
      highlightOrder: {
        description: "Highlights an order in the app's order list.",
        args: { order: { type: "string", required: true, description: "Order number, such as 1042." } },
        when: "immediate",
        run: ({ order }) => setState((s) => ({ ...s, highlighted: String(order) })),
      },
    }),
    [],
  );
  // The app's router: Kit checks that `to` is an app path, the app knows which pages exist.
  const navigate = React.useCallback((to: string) => {
    if (!DEMO_PAGES.some((p) => p.path === to)) throw new Error(`There is no page ${to}. Pages: ${DEMO_PAGES.map((p) => p.path).join(", ")}.`);
    setState((s) => ({ ...s, page: to }));
  }, []);
  return { state, set, functions, navigate };
}

/** addToCart's spec; the panel registers it (useA2uiFunctions) while it is on screen. */
export const ADD_TO_CART = {
  description: "Adds a product to the user's cart.",
  args: { sku: { type: "string", required: true, description: "Product code." }, name: { type: "string", description: "Product name to show." } },
} as const;

/* ── The app's own component ── */

export const ORDER_STEPS = ["hazırlanıyor", "kargoda", "teslim edildi"] as const;

/** OrderStatus, described once; the web and native hosts give it a `render` with defineA2uiComponent. */
export const ORDER_STATUS_SPEC: AppComponentSpec = {
  name: "OrderStatus",
  description: "One order's delivery: its number, the step it is at and when it arrives, with a progress bar.",
  props: {
    order: { type: "string", required: true, dynamic: true, description: "Order number, such as 1042." },
    status: { type: "enum", values: ORDER_STEPS, required: true, description: "The step." },
    eta: { type: "string", dynamic: true, description: "When it arrives, in words." },
  },
  a11y: 'A group read as one line ("Sipariş 1042: kargoda, Yarın 14:00\'e kadar"); the bar is named "Teslimat".',
  named: { prop: "order", why: "(the order number names it)" },
  example: { components: [{ id: "root", component: "OrderStatus", order: "1042", status: "kargoda", eta: "Yarın 14:00'e kadar" }] },
};

/** What OrderStatus shows, for both renderers. */
export function orderStatusView(order: string, status: string, eta: string) {
  const step = Math.max(0, ORDER_STEPS.indexOf(status as (typeof ORDER_STEPS)[number]));
  return {
    label: `Sipariş ${order}: ${status}${eta ? `, ${eta}` : ""}`,
    tone: (status === "teslim edildi" ? "positive" : "info") as "positive" | "info",
    progress: ((step + 1) / ORDER_STEPS.length) * 100,
  };
}
