import type { AppFunction } from "@kit/a2ui/core";
import {
  Alert,
  AlertDescription,
  AlertTitle,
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
  Text,
} from "@kit/ui-native";
import { ArrowRightIcon, SendIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import { DEMO_ORDERS, DEMO_PAGES, demoPageLabel, useDemoApp, type DemoAppState, type DemoToast } from "../../shared/a2ui-app-demo";

interface Ctx {
  functions: Record<string, AppFunction>;
  state: DemoAppState;
  set: (patch: Partial<DemoAppState>) => void;
}
const AppContext = React.createContext<Ctx | null>(null);

/** Native has no toast component in Kit; the demo shows a banner at the bottom that closes itself after 4 s. */
function Toasts({ toasts }: { toasts: DemoToast[] }) {
  return (
    // Above the home indicator; the page under it keeps scrolling.
    <View pointerEvents="box-none" aria-live="polite" className="absolute inset-x-4 bottom-12 gap-2">
      {toasts.map((t) => (
        <Alert key={t.id} tone={t.tone} className="shadow-overlay">
          <AlertTitle>{t.title}</AlertTitle>
          {t.description ? <AlertDescription>{t.description}</AlertDescription> : null}
        </Alert>
      ))}
    </View>
  );
}

/** The demo app around A2UI surfaces (native): its sidebar, command palette and toasts are what app functions open. */
export function A2uiDemoApp({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<DemoToast[]>([]);
  const showToast = React.useCallback((t: DemoToast) => {
    setToasts((list) => [...list.slice(-2), t]);
    setTimeout(() => setToasts((list) => list.filter((x) => x.id !== t.id)), 4000);
  }, []);
  const { state, set, functions } = useDemoApp(showToast);
  const value = React.useMemo(() => ({ functions, state, set }), [functions, state, set]);
  return (
    <AppContext.Provider value={value}>
      <View className="flex-1">
        {children}
        <Toasts toasts={toasts} />
      </View>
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

export function useA2uiDemoAppFunctions(): Record<string, AppFunction> | undefined {
  return React.useContext(AppContext)?.functions;
}

/** What the app shows of the agent's calls: page, message box, sent messages, orders, cart. */
export function A2uiDemoAppPanel() {
  const ctx = React.useContext(AppContext);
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
      </CardContent>
    </Card>
  );
}
