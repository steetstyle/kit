import { A2uiProvider, defineA2uiComponent, useA2ui, useA2uiFunctions, type NodeProps } from "@kit/a2ui/web";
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
  Progress,
} from "@kit/ui";
import { ArrowRightIcon, SendIcon } from "lucide-react";
import * as React from "react";
import { ADD_TO_CART, DEMO_ORDERS, DEMO_PAGES, demoPageLabel, ORDER_STATUS_SPEC, orderStatusView, useDemoApp, type DemoAppState } from "../shared/a2ui-app-demo";

interface Ctx {
  state: DemoAppState;
  set: (patch: Partial<DemoAppState>) => void;
}
const AppContext = React.createContext<Ctx | null>(null);

function OrderStatusNode({ node, ctx }: NodeProps) {
  const order = ctx.string(node.order);
  const status = ctx.string(node.status);
  const eta = ctx.string(node.eta);
  const view = orderStatusView(order, status, eta);
  return (
    <div role="group" aria-label={view.label} className="flex flex-col gap-2 rounded-lg border border-line p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-label text-on-surface">Sipariş #{order}</span>
        <Badge tone={view.tone}>{status}</Badge>
      </div>
      <Progress value={view.progress} aria-label="Teslimat" />
      {eta ? <span className="text-caption text-on-surface-subtle">{eta}</span> : null}
    </div>
  );
}

/** The app's own component: its spec (shared with native) and how the web draws it. */
export const OrderStatus = defineA2uiComponent({ ...ORDER_STATUS_SPEC, render: OrderStatusNode });

/**
 * The demo app around A2UI surfaces (web). A2uiProvider brings Kit's functions; the app adds its drawer, palette,
 * message box, order highlight, router and its OrderStatus component. Processors inside connect with useA2ui().
 */
export function A2uiDemoApp({ children }: { children: React.ReactNode }) {
  const { state, set, functions, navigate } = useDemoApp();
  const value = React.useMemo(() => ({ state, set }), [state, set]);
  return (
    <AppContext.Provider value={value}>
      <A2uiProvider components={[OrderStatus]} functions={functions} navigate={navigate}>
        {children}
      </A2uiProvider>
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

/** What the app shows of the agent's calls (page, orders, message box, cart) and what the agent is told about this app. */
export function A2uiDemoAppPanel() {
  const ctx = React.useContext(AppContext);
  const { functions, components } = useA2ui();
  // Registered while the panel is on screen: the cart lives here.
  useA2uiFunctions({
    addToCart: {
      ...ADD_TO_CART,
      run: ({ sku, name }) => {
        ctx?.set({ cart: [...(ctx?.state.cart ?? []), String(sku)] });
        functions.showToast?.run({ title: `${String(name ?? sku)} sepete eklendi`, tone: "positive" });
      },
    },
  });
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
        <section aria-labelledby="a2ui-agent-sees" className="flex flex-col gap-2">
          <h3 id="a2ui-agent-sees" className="text-label text-on-surface">
            Ajanın gördüğü
          </h3>
          <p className="text-caption text-on-surface-subtle">Kendiliğinden: uygulamanın bileşenleri ve burada çalışan fonksiyonlar.</p>
          <ul aria-label="Uygulama bileşenleri" className="flex flex-wrap gap-1">
            {Object.keys(components).map((name) => (
              <li key={name}>
                <Badge tone="brand">{name}</Badge>
              </li>
            ))}
          </ul>
          <ul aria-label="Fonksiyonlar" className="flex flex-wrap gap-1">
            {Object.entries(functions).map(([name, f]) => (
              <li key={name}>
                <Badge appearance="outline">{f.when === "immediate" ? `${name} · hemen` : name}</Badge>
              </li>
            ))}
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}
