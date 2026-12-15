import type { AppFunction } from "@kit/a2ui/core";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  Field,
  Input,
  toast,
} from "@kit/ui";
import { ArrowRightIcon, SendIcon } from "lucide-react";
import * as React from "react";
import { DEMO_ORDERS, DEMO_PAGES, demoPageLabel, useDemoApp, type DemoAppState, type DemoToast } from "../shared/a2ui-app-demo";

interface Ctx {
  functions: Record<string, AppFunction>;
  state: DemoAppState;
  set: (patch: Partial<DemoAppState>) => void;
}
const AppContext = React.createContext<Ctx | null>(null);

const TOAST = { neutral: toast, info: toast.info, positive: toast.success, warning: toast.warning, negative: toast.error } as const;
const showToast = (t: DemoToast) => TOAST[t.tone](t.title, { description: t.description });

/**
 * The demo app around A2UI surfaces: its sidebar, command palette and toasts are what an agent's app functions open.
 * Processors made inside get the functions from useA2uiDemoAppFunctions(). Toasts go to the app's own Toaster.
 */
export function A2uiDemoApp({ children }: { children: React.ReactNode }) {
  const { state, set, functions } = useDemoApp(showToast);
  const value = React.useMemo(() => ({ functions, state, set }), [functions, state, set]);
  return (
    <AppContext.Provider value={value}>
      {children}
      <Drawer open={state.sidebar} onOpenChange={(sidebar) => set({ sidebar })} direction="left">
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Mağaza</DrawerTitle>
            <DrawerDescription>Ajan bu kenar çubuğunu openSidebar ile açtı.</DrawerDescription>
          </DrawerHeader>
          <nav aria-label="Sayfalar" className="flex flex-col gap-1 px-inset-card pb-inset-card">
            {DEMO_PAGES.map((p) => (
              <Button key={p.path} variant={state.page === p.path ? "secondary" : "ghost"} className="justify-start" aria-current={state.page === p.path ? "page" : undefined} onClick={() => set({ page: p.path, sidebar: false })}>
                {p.label}
              </Button>
            ))}
          </nav>
        </DrawerContent>
      </Drawer>
      <CommandDialog open={state.command !== null} onOpenChange={(open) => set({ command: open ? (state.command ?? "") : null })} title="Komut paleti" description="Sayfa ve sipariş ara">
        <CommandInput placeholder="Ara…" value={state.command ?? ""} onValueChange={(command) => set({ command })} />
        <CommandList>
          <CommandEmpty>Sonuç yok</CommandEmpty>
          <CommandGroup heading="Sayfalar">
            {DEMO_PAGES.map((p) => (
              <CommandItem key={p.path} value={p.label} onSelect={() => set({ page: p.path, command: null })}>
                {p.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Siparişler">
            {DEMO_ORDERS.map((o) => (
              <CommandItem key={o.id} value={`sipariş ${o.id} ${o.title}`} onSelect={() => set({ highlighted: o.id, command: null })}>
                Sipariş {o.id} · {o.title}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </AppContext.Provider>
  );
}

/** The functions of the surrounding A2uiDemoApp, or undefined outside one. */
export function useA2uiDemoAppFunctions(): Record<string, AppFunction> | undefined {
  return React.useContext(AppContext)?.functions;
}

/** What the app shows of the agent's calls: page, message box, sent messages, orders, cart. */
export function A2uiDemoAppPanel() {
  const ctx = React.useContext(AppContext);
  if (!ctx) return null;
  const { state, set } = ctx;
  return (
    <Card aria-label="Uygulama">
      <CardHeader>
        <CardTitle>Uygulama</CardTitle>
        <CardDescription>
          Şu anki sayfa: <span className="text-on-surface">{demoPageLabel(state.page)}</span> · Sepet: {state.cart.length} ürün
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul aria-label="Siparişler" className="flex flex-col gap-1">
          {DEMO_ORDERS.map((o) => (
            <li key={o.id} className={state.highlighted === o.id ? "flex items-center justify-between rounded-md bg-selected px-3 py-2 text-body-md text-on-surface" : "flex items-center justify-between rounded-md px-3 py-2 text-body-md text-on-surface"}>
              <span>
                #{o.id} {o.title}
              </span>
              {state.highlighted === o.id ? <Badge tone="info">Ajan vurguladı</Badge> : <span className="text-caption text-on-surface-subtle">{o.when}</span>}
            </li>
          ))}
        </ul>
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (state.draft.trim()) set({ sent: [...state.sent, state.draft], draft: "" });
          }}
        >
          <Field label="Mesaj" className="flex-1">
            <Input value={state.draft} onChange={(e) => set({ draft: e.target.value })} placeholder="Bir şey sorun" />
          </Field>
          <Button type="submit" size="icon" aria-label="Gönder">
            <SendIcon />
          </Button>
        </form>
        {state.sent.length ? (
          <ul aria-label="Gönderilen mesajlar" className="flex flex-col gap-1">
            {state.sent.map((m, i) => (
              <li key={i} className="flex items-center gap-2 text-body-md text-on-surface">
                <ArrowRightIcon aria-hidden className="size-icon-sm text-on-surface-subtle" />
                {m}
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}
