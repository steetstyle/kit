import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  Field,
  Icon,
  Input,
  Label,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
} from "@kit/ui-native";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, ClockIcon, CloudIcon, CodeIcon, FastForwardIcon, GitPullRequestIcon, HandIcon, PlusIcon, XIcon, type LucideIcon } from "lucide-react-native";
import * as React from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { PLUGINS } from "../../shared/assistant-demo";
import { MODELS } from "../../shared/chat-demo";
import { PERMISSION_MODES } from "../../shared/composer-demo";
import {
  FREQUENCIES,
  REPO_EVENTS,
  MINUTES,
  newTrigger,
  PERMISSION_NOTE,
  REPOSITORIES,
  TRIGGERS,
  WEEKDAYS,
  type ScheduledTask,
  type Trigger,
  type TriggerKind,
} from "../../shared/list-demo";

// The same dialog as the web example (packages/examples/src/web/assistant/scheduled-task-dialog.tsx). Choices are menus here:
// a phone has no time input, so the time is an hour menu and a minute menu.

const TRIGGER_ICON: Record<TriggerKind, LucideIcon> = { schedule: ClockIcon, repo: GitPullRequestIcon, api: CodeIcon };
const MODEL_OPTIONS = ["Varsayılan model", ...MODELS.map((m) => m.label)];
const CONNECTORS = PLUGINS.filter((p) => p.kind === "Bağlayıcı");
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const menuItemRadio = "menuitemradio" as React.ComponentProps<typeof View>["role"];

export interface ScheduledTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (task: ScheduledTask) => void;
  onSetUpWithKit?: () => void;
}

/** A small menu button that picks one of `options`; the web dialog uses Select for the same job. */
function Picker({ label, value, options, onChange }: { label: string; value: string; options: { id: string; label: string }[]; onChange: (id: string) => void }) {
  const current = options.find((o) => o.id === value) ?? options[0]!;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`${label}: ${current.label}`}>
          <Text>{current.label}</Text>
          <Icon as={ChevronDownIcon} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-72 w-48">
        <ScrollView>
          {options.map((o) => (
            <DropdownMenuItem key={o.id} role={menuItemRadio} aria-checked={o.id === value} onPress={() => onChange(o.id)}>
              <Text className="flex-1">{o.label}</Text>
              {o.id === value ? <Icon as={CheckIcon} className="text-on-surface-brand" /> : null}
            </DropdownMenuItem>
          ))}
        </ScrollView>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TriggerRow({ trigger, onChange, onRemove, first }: { trigger: Trigger; onChange: (t: Trigger) => void; onRemove: () => void; first: boolean }) {
  const set = (patch: Partial<Trigger>) => onChange({ ...trigger, ...patch });
  const kind = TRIGGERS.find((t) => t.id === trigger.kind)!;
  return (
    <View className="flex-row flex-wrap items-center gap-2" role="group" aria-label={`Tetikleyici: ${kind.label}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="sm">
            <Icon as={TRIGGER_ICON[trigger.kind]} />
            <Text>{kind.label}</Text>
            <Icon as={ChevronDownIcon} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-72">
          {TRIGGERS.map((t) => (
            <DropdownMenuItem key={t.id} role={menuItemRadio} aria-checked={t.id === trigger.kind} className="items-start py-1.5" onPress={() => set({ kind: t.id })}>
              <Icon as={TRIGGER_ICON[t.id]} className="mt-0.5" />
              <View className="flex-1">
                <Text>{t.label}</Text>
                <Text className="text-caption text-on-surface-subtle">{t.description}</Text>
              </View>
              {t.id === trigger.kind ? <Icon as={CheckIcon} className="mt-0.5 text-on-surface-brand" /> : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {trigger.kind === "schedule" ? (
        <>
          <Picker label="Sıklık" value={trigger.frequency} options={FREQUENCIES} onChange={(id) => set({ frequency: id as Trigger["frequency"], day: 0 })} />
          {trigger.frequency === "weekly" ? (
            <Picker label="Gün" value={String(trigger.day)} options={WEEKDAYS.map((d, i) => ({ id: String(i), label: d }))} onChange={(id) => set({ day: Number(id) })} />
          ) : null}
          {trigger.frequency === "monthly" ? (
            <Picker
              label="Ayın günü"
              value={String(trigger.day)}
              options={Array.from({ length: 28 }, (_, i) => ({ id: String(i), label: `${i + 1}. gün` }))}
              onChange={(id) => set({ day: Number(id) })}
            />
          ) : null}
          {trigger.frequency !== "hourly" ? (
            <Picker label="Saat" value={trigger.time.slice(0, 2)} options={HOURS.map((h) => ({ id: h, label: h }))} onChange={(h) => set({ time: `${h}:${trigger.time.slice(3)}` })} />
          ) : null}
          <Picker label="Dakika" value={trigger.time.slice(3)} options={MINUTES.map((m) => ({ id: m, label: `:${m}` }))} onChange={(m) => set({ time: `${trigger.time.slice(0, 2)}:${m}` })} />
        </>
      ) : trigger.kind === "repo" ? (
        <Picker label="Depo olayı" value={trigger.repoEvent} options={REPO_EVENTS.map((e) => ({ id: e, label: e }))} onChange={(repoEvent) => set({ repoEvent })} />
      ) : (
        <Text className="text-caption text-on-surface-subtle">Görev oluşturulunca bir uç nokta adresi verilir.</Text>
      )}
      {!first ? (
        <Button variant="ghost" size="icon-sm" aria-label="Tetikleyiciyi kaldır" onPress={onRemove}>
          <Icon as={XIcon} />
        </Button>
      ) : null}
    </View>
  );
}

function SwitchRow({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <View className="min-h-9 flex-row items-center justify-between gap-4">
      <View className="flex-1">
        <Text>{label}</Text>
        {description ? <Text className="text-caption text-on-surface-subtle">{description}</Text> : null}
      </View>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </View>
  );
}

const EMPTY = { title: "", instructions: "" };

/** "Elle kur": a scheduled task set up by hand. Closing it with unsaved changes asks first. */
export function ScheduledTaskDialog({ open, onOpenChange, onCreate, onSetUpWithKit }: ScheduledTaskDialogProps) {
  const [form, setForm] = React.useState(EMPTY);
  const [permission, setPermission] = React.useState<ScheduledTask["permission"]>("auto");
  const [model, setModel] = React.useState(MODEL_OPTIONS[0]!);
  const [triggers, setTriggers] = React.useState<Trigger[]>(() => [newTrigger()]);
  const [repository, setRepository] = React.useState(REPOSITORIES[0]!);
  const [connectors, setConnectors] = React.useState<string[]>(() => CONNECTORS.filter((c) => c.installed).map((c) => c.id));
  const [notify, setNotify] = React.useState(true);
  const [emailOnError, setEmailOnError] = React.useState(false);
  const [advanced, setAdvanced] = React.useState(false);
  const [advancedTab, setAdvancedTab] = React.useState("general");
  const [confirm, setConfirm] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  // The dialog may be taller than a phone screen: it stops 16px from each edge and its form scrolls.
  const { height } = useWindowDimensions();

  React.useEffect(() => {
    if (!open) return;
    setForm(EMPTY);
    setPermission("auto");
    setModel(MODEL_OPTIONS[0]!);
    setTriggers([newTrigger()]);
    setRepository(REPOSITORIES[0]!);
    setNotify(true);
    setEmailOnError(false);
    setAdvanced(false);
    setTouched(false);
  }, [open]);

  const dirty = touched || !!form.title || !!form.instructions;
  const requestClose = (next: boolean) => {
    if (next) return onOpenChange(true);
    if (dirty) setConfirm(true);
    else onOpenChange(false);
  };
  const touch = <T,>(fn: (v: T) => void) => (v: T) => {
    setTouched(true);
    fn(v);
  };
  const valid = !!form.title.trim() && !!form.instructions.trim();
  const create = () => {
    if (!valid) return;
    onCreate({
      id: `task-${Date.now()}`,
      title: form.title.trim(),
      instructions: form.instructions.trim(),
      icon: "list",
      triggers,
      permission,
      model,
      repository,
      connectors,
      notify,
      status: "active",
      source: repository === "Yok" ? "chat" : "code",
      nextRunIn: Number(triggers[0]!.time.slice(0, 2)) * 60 + Number(triggers[0]!.time.slice(3)),
    });
    onOpenChange(false);
  };
  const current = PERMISSION_MODES.find((m) => m.id === permission)!;

  return (
    <>
      <Dialog open={open} onOpenChange={requestClose}>
        <DialogContent size="lg" style={{ maxHeight: height - 32 }}>
          <DialogHeader>
            <DialogTitle>Yeni zamanlanmış görev</DialogTitle>
            <Button
              variant="link"
              size="sm"
              className="self-start px-0"
              onPress={() => {
                onOpenChange(false);
                onSetUpWithKit?.();
              }}
            >
              <Text>Bunun yerine Kit ile kur</Text>
            </Button>
          </DialogHeader>
          <ScrollView style={{ flexShrink: 1 }} contentContainerClassName="gap-stack-form" keyboardShouldPersistTaps="handled">
            <Field label="Ad" required>
              <Input placeholder="Günlük özet" value={form.title} onChangeText={(title) => setForm((f) => ({ ...f, title }))} />
            </Field>
            <Field label="Talimatlar" required>
              <Textarea
                numberOfLines={5}
                placeholder="Bu görevin nasıl yürümesini istediğinizi yazın"
                value={form.instructions}
                onChangeText={(instructions) => setForm((f) => ({ ...f, instructions }))}
              />
            </Field>
            <View className="flex-row items-center justify-between">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" aria-label={`İzin modu: ${current.label}`}>
                    <Icon as={permission === "auto" ? FastForwardIcon : HandIcon} />
                    <Text>{current.label}</Text>
                    <Icon as={ChevronDownIcon} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-72">
                  <DropdownMenuLabel>İzin modu</DropdownMenuLabel>
                  {PERMISSION_MODES.map((m) => (
                    <DropdownMenuItem key={m.id} role={menuItemRadio} aria-checked={m.id === permission} className="items-start py-1.5" onPress={() => touch(setPermission)(m.id)}>
                      <View className="flex-1">
                        <Text>{m.label}</Text>
                        <Text className="text-caption text-on-surface-subtle">{m.description}</Text>
                      </View>
                      {m.id === permission ? <Icon as={CheckIcon} className="mt-0.5 text-on-surface-brand" /> : null}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Picker label="Model" value={model} options={MODEL_OPTIONS.map((m) => ({ id: m, label: m }))} onChange={touch(setModel)} />
            </View>
            <View className="rounded-lg border border-line px-3 py-2.5">
              <Text className="text-body-md text-on-surface-subtle">{PERMISSION_NOTE[permission]}</Text>
            </View>
            <View className="gap-2">
              <View className="flex-row items-center justify-between">
                <Label>Tetikleyici</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label="Tetikleyici ekle">
                      <Icon as={PlusIcon} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-72">
                    {TRIGGERS.filter((t) => t.id !== "schedule").map((t) => (
                      <DropdownMenuItem key={t.id} className="items-start py-1.5" onPress={() => touch(setTriggers)([...triggers, newTrigger(t.id)])}>
                        <Icon as={TRIGGER_ICON[t.id]} className="mt-0.5" />
                        <View className="flex-1">
                          <Text>{t.label}</Text>
                          <Text className="text-caption text-on-surface-subtle">{t.description}</Text>
                        </View>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </View>
              {triggers.map((t, i) => (
                <TriggerRow
                  key={t.id}
                  first={i === 0}
                  trigger={t}
                  onChange={touch((next: Trigger) => setTriggers((list) => list.map((x) => (x.id === t.id ? next : x))))}
                  onRemove={() => setTriggers((list) => list.filter((x) => x.id !== t.id))}
                />
              ))}
            </View>
            <Button variant="ghost" className="justify-between px-2" aria-expanded={advanced} onPress={() => setAdvanced((a) => !a)}>
              <Text>Gelişmiş ayarlar</Text>
              <Icon as={advanced ? ChevronDownIcon : ChevronRightIcon} />
            </Button>
            {advanced ? (
              <Tabs value={advancedTab} onValueChange={setAdvancedTab}>
                <TabsList aria-label="Gelişmiş ayarlar">
                  <TabsTrigger value="general">
                    <Text>Genel</Text>
                  </TabsTrigger>
                  <TabsTrigger value="connectors">
                    <Text>Bağlayıcılar</Text>
                  </TabsTrigger>
                  <TabsTrigger value="notifications">
                    <Text>Bildirimler</Text>
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="general" className="flex-row items-center justify-between gap-4 py-2">
                  <View className="flex-1">
                    <Label>Depo</Label>
                    <Text className="text-caption text-on-surface-subtle">Bir depo seçmek bunu bir kod görevi yapar.</Text>
                  </View>
                  <Picker label="Depo" value={repository} options={REPOSITORIES.map((r) => ({ id: r, label: r }))} onChange={touch(setRepository)} />
                </TabsContent>
                <TabsContent value="connectors" className="gap-1 py-2">
                  {CONNECTORS.map((c) => (
                    <SwitchRow
                      key={c.id}
                      label={c.name}
                      description={c.description}
                      checked={connectors.includes(c.id)}
                      onChange={touch((on: boolean) => setConnectors((list) => (on ? [...list, c.id] : list.filter((x) => x !== c.id))))}
                    />
                  ))}
                </TabsContent>
                <TabsContent value="notifications" className="gap-1 py-2">
                  <SwitchRow label="Görev bitince bildir" checked={notify} onChange={touch(setNotify)} />
                  <SwitchRow label="Hata olursa e-posta gönder" checked={emailOnError} onChange={touch(setEmailOnError)} />
                </TabsContent>
              </Tabs>
            ) : null}
            <View className="flex-row items-start gap-2">
              <Icon as={CloudIcon} className="mt-0.5 size-icon-sm text-on-surface-subtle" />
              <Text className="flex-1 text-caption text-on-surface-subtle">
                Bulutta çalışır, bilgisayarınız kapalıyken de. Bunu değiştirmek için görevi masaüstü uygulamasında düzenleyip “Bu bilgisayar gerekli”yi açın.
              </Text>
            </View>
          </ScrollView>
          <DialogFooter className="flex-row justify-end">
            <Button variant="secondary" onPress={() => requestClose(false)}>
              <Text>Vazgeç</Text>
            </Button>
            <Button disabled={!valid} onPress={create}>
              <Text>Oluştur</Text>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Kaydedilmemiş değişiklikler silinsin mi?</AlertDialogTitle>
            <AlertDialogDescription>Değişiklikleriniz kaydedilmedi ve kaybolacak.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              <Text>Düzenlemeye devam et</Text>
            </AlertDialogCancel>
            <AlertDialogAction variant="destructive" onPress={() => onOpenChange(false)}>
              <Text>Sil</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
