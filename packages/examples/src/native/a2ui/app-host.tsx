import { A2uiProvider, defineA2uiComponent, useA2ui, useA2uiFunctions, type NodeProps } from "@kit/a2ui/native";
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
  Icon,
  Input,
  Progress,
  Text,
} from "@kit/ui-native";
import { ArrowRightIcon, SendIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import { ADD_TO_CART, DEMO_ORDERS, DEMO_PAGES, demoPageLabel, ORDER_STATUS_SPEC, orderStatusView, useDemoApp, type DemoAppState } from "../../shared/a2ui-app-demo";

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
    <View accessible role="group" aria-label={view.label} className="gap-2 rounded-lg border border-line p-4">
      <View className="flex-row items-center justify-between gap-2">
        <Text variant="label">Sipariş #{order}</Text>
        <Badge tone={view.tone}>
          <Text>{status}</Text>
        </Badge>
      </View>
      <Progress value={view.progress} aria-label="Teslimat" />
      {eta ? <Text className="text-caption text-on-surface-subtle">{eta}</Text> : null}
    </View>
  );
}

/** The app's own component: its spec (shared with web) and how native draws it. */
export const OrderStatus = defineA2uiComponent({ ...ORDER_STATUS_SPEC, render: OrderStatusNode });

/**
 * The demo app around A2UI surfaces (native). A2uiProvider brings Kit's functions (and draws toasts); the app adds
 * its drawer, palette, message box, order highlight, router and its OrderStatus component.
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
          <View role="navigation" aria-label="Sayfalar" className="gap-1 px-inset-card pb-inset-card">
            {DEMO_PAGES.map((p) => (
              <Button key={p.path} variant={state.page === p.path ? "secondary" : "ghost"} className="justify-start" aria-current={state.page === p.path ? "page" : undefined} onPress={() => set({ page: p.path, sidebar: false })}>
                <Text>{p.label}</Text>
              </Button>
            ))}
          </View>
        </DrawerContent>
      </Drawer>
      <CommandDialog open={state.command !== null} onOpenChange={(open) => set({ command: open ? (state.command ?? "") : null })} title="Komut paleti" description="Sayfa ve sipariş ara">
        <CommandInput placeholder="Ara…" value={state.command ?? ""} onChangeText={(command) => set({ command })} />
        <CommandList>
          <CommandEmpty>Sonuç yok</CommandEmpty>
          <CommandGroup heading="Sayfalar">
            {DEMO_PAGES.map((p) => (
              <CommandItem key={p.path} value={p.label} onSelect={() => set({ page: p.path, command: null })}>
                <Text>{p.label}</Text>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Siparişler">
            {DEMO_ORDERS.map((o) => (
              <CommandItem key={o.id} value={`sipariş ${o.id} ${o.title}`} onSelect={() => set({ highlighted: o.id, command: null })}>
                <Text>
                  Sipariş {o.id} · {o.title}
                </Text>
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
  const send = () => {
    if (state.draft.trim()) set({ sent: [...state.sent, state.draft], draft: "" });
  };
  return (
    <Card aria-label="Uygulama">
      <CardHeader>
        <CardTitle>Uygulama</CardTitle>
        <CardDescription>
          Şu anki sayfa: {demoPageLabel(state.page)} · Sepet: {state.cart.length} ürün
        </CardDescription>
      </CardHeader>
      <CardContent className="gap-4">
        <View role="list" aria-label="Siparişler" className="gap-1">
          {DEMO_ORDERS.map((o) => (
            <View key={o.id} role="listitem" className={state.highlighted === o.id ? "flex-row items-center justify-between rounded-md bg-selected px-3 py-2" : "flex-row items-center justify-between rounded-md px-3 py-2"}>
              <Text className="flex-1">
                #{o.id} {o.title}
              </Text>
              {state.highlighted === o.id ? (
                <Badge tone="info">
                  <Text>Ajan vurguladı</Text>
                </Badge>
              ) : (
                <Text className="text-caption text-on-surface-subtle">{o.when}</Text>
              )}
            </View>
          ))}
        </View>
        <View className="flex-row items-end gap-2">
          <Field label="Mesaj" className="flex-1">
            <Input value={state.draft} onChangeText={(draft) => set({ draft })} placeholder="Bir şey sorun" onSubmitEditing={send} />
          </Field>
          <Button size="icon" aria-label="Gönder" onPress={send}>
            <Icon as={SendIcon} />
          </Button>
        </View>
        {state.sent.length ? (
          <View role="list" aria-label="Gönderilen mesajlar" className="gap-1">
            {state.sent.map((m, i) => (
              <View key={i} role="listitem" className="flex-row items-center gap-2">
                <Icon as={ArrowRightIcon} className="size-icon-sm text-on-surface-subtle" />
                <Text>{m}</Text>
              </View>
            ))}
          </View>
        ) : null}
        <View className="gap-2">
          <Text role="heading" variant="label">
            Ajanın gördüğü
          </Text>
          <Text className="text-caption text-on-surface-subtle">Kendiliğinden: uygulamanın bileşenleri ve burada çalışan fonksiyonlar.</Text>
          <View role="list" aria-label="Uygulama bileşenleri" className="flex-row flex-wrap gap-1">
            {Object.keys(components).map((name) => (
              <Badge key={name} tone="brand" role="listitem">
                <Text>{name}</Text>
              </Badge>
            ))}
          </View>
          <View role="list" aria-label="Fonksiyonlar" className="flex-row flex-wrap gap-1">
            {Object.entries(functions).map(([name, f]) => (
              <Badge key={name} appearance="outline" role="listitem">
                <Text>{f.when === "immediate" ? `${name} · hemen` : name}</Text>
              </Badge>
            ))}
          </View>
        </View>
      </CardContent>
    </Card>
  );
}
