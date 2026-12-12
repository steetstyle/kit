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
  cn,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  Field,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@kit/ui";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, ClockIcon, CloudIcon, CodeIcon, FastForwardIcon, GitPullRequestIcon, HandIcon, PlusIcon, XIcon, type LucideIcon } from "lucide-react";
import * as React from "react";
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
  type Frequency,
  type ScheduledTask,
  type Trigger,
  type TriggerKind,
} from "../../shared/list-demo";

const TRIGGER_ICON: Record<TriggerKind, LucideIcon> = { schedule: ClockIcon, repo: GitPullRequestIcon, api: CodeIcon };
const MODEL_OPTIONS = ["Varsayılan model", ...MODELS.map((m) => m.label)];
const CONNECTORS = PLUGINS.filter((p) => p.kind === "Bağlayıcı");

export interface ScheduledTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (task: ScheduledTask) => void;
  /** "Bunun yerine Kit ile kur": start a chat that sets the task up. */
  onSetUpWithKit?: () => void;
}

/** One trigger row: its kind, then what that kind needs (frequency, day and time; or a repository event). */
function TriggerRow({ trigger, onChange, onRemove, first }: { trigger: Trigger; onChange: (t: Trigger) => void; onRemove?: () => void; first: boolean }) {
  const Icon = TRIGGER_ICON[trigger.kind];
  const set = (patch: Partial<Trigger>) => onChange({ ...trigger, ...patch });
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Tetikleyici: ${TRIGGERS.find((t) => t.id === trigger.kind)!.label}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="secondary" size="sm">
            <Icon />
            {TRIGGERS.find((t) => t.id === trigger.kind)!.label}
            <ChevronDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-72">
          {TRIGGERS.map((t) => {
            const TIcon = TRIGGER_ICON[t.id];
            return (
              <DropdownMenuItem key={t.id} role="menuitemradio" aria-checked={t.id === trigger.kind} className="items-start py-1.5" onSelect={() => set({ kind: t.id })}>
                <TIcon className="mt-0.5" />
                <span className="flex flex-1 flex-col">
                  <span>{t.label}</span>
                  <span className="text-caption text-on-surface-subtle">{t.description}</span>
                </span>
                {t.id === trigger.kind ? <CheckIcon className="mt-0.5 text-on-surface-brand" /> : null}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      {trigger.kind === "schedule" ? (
        <>
          <Select value={trigger.frequency} onValueChange={(v) => set({ frequency: v as Frequency, day: 0 })}>
            <SelectTrigger size="sm" aria-label="Sıklık" className="w-auto">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FREQUENCIES.map((f) => (
                <SelectItem key={f.id} value={f.id}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {trigger.frequency === "weekly" ? (
            <Select value={String(trigger.day)} onValueChange={(v) => set({ day: Number(v) })}>
              <SelectTrigger size="sm" aria-label="Gün" className="w-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WEEKDAYS.map((d, i) => (
                  <SelectItem key={d} value={String(i)}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          {trigger.frequency === "monthly" ? (
            <Select value={String(trigger.day)} onValueChange={(v) => set({ day: Number(v) })}>
              <SelectTrigger size="sm" aria-label="Ayın günü" className="w-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 28 }, (_, i) => (
                  <SelectItem key={i} value={String(i)}>
                    {`${i + 1}. gün`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          {trigger.frequency === "hourly" ? (
            <Select value={trigger.time.slice(3)} onValueChange={(v) => set({ time: `${trigger.time.slice(0, 2)}:${v}` })}>
              <SelectTrigger size="sm" aria-label="Dakika" className="w-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MINUTES.map((m) => (
                  <SelectItem key={m} value={m}>
                    {`:${m}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input type="time" aria-label="Saat" value={trigger.time} onChange={(e) => set({ time: e.target.value || trigger.time })} className="h-control-sm w-28" />
          )}
        </>
      ) : trigger.kind === "repo" ? (
        <Select value={trigger.repoEvent} onValueChange={(v) => set({ repoEvent: v })}>
          <SelectTrigger size="sm" aria-label="Depo olayı" className="w-auto">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {REPO_EVENTS.map((e) => (
              <SelectItem key={e} value={e}>
                {e}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <span className="text-caption text-on-surface-subtle">Görev oluşturulunca bir uç nokta adresi verilir.</span>
      )}
      {!first && onRemove ? (
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Tetikleyiciyi kaldır" className="ml-auto" onClick={onRemove}>
          <XIcon />
        </Button>
      ) : null}
    </div>
  );
}

const EMPTY = { title: "", instructions: "" };

/**
 * "Elle kur": a scheduled task set up by hand, as in the reference app. Name and instructions, permission mode and model, one or more
 * triggers (a schedule, a repository event or an API call), and advanced settings (repository, connectors, notifications).
 * Closing it with unsaved changes asks first.
 */
export function ScheduledTaskDialog({ open, onOpenChange, onCreate, onSetUpWithKit }: ScheduledTaskDialogProps) {
  const [form, setForm] = React.useState(EMPTY);
  const [permission, setPermission] = React.useState<ScheduledTask["permission"]>("auto");
  const [model, setModel] = React.useState(MODEL_OPTIONS[0]!);
  const [triggers, setTriggers] = React.useState<Trigger[]>(() => [newTrigger()]);
  const [repository, setRepository] = React.useState(REPOSITORIES[0]!);
  const [connectors, setConnectors] = React.useState<string[]>(() => CONNECTORS.filter((c) => c.installed).map((c) => c.id));
  const [notify, setNotify] = React.useState(true);
  const [emailOnError, setEmailOnError] = React.useState(false);
  const [confirm, setConfirm] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const nameRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setForm(EMPTY);
    setPermission("auto");
    setModel(MODEL_OPTIONS[0]!);
    setTriggers([newTrigger()]);
    setRepository(REPOSITORIES[0]!);
    setNotify(true);
    setEmailOnError(false);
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
  const valid = form.title.trim() && form.instructions.trim();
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
        <DialogContent
          size="lg"
          className="max-h-dvh overflow-y-auto"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            nameRef.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>Yeni zamanlanmış görev</DialogTitle>
            <DialogDescription asChild>
              <button
                type="button"
                className="self-start text-caption text-on-surface-subtle underline underline-offset-4 hover:text-on-surface"
                onClick={() => {
                  onOpenChange(false);
                  onSetUpWithKit?.();
                }}
              >
                Bunun yerine Kit ile kur
              </button>
            </DialogDescription>
          </DialogHeader>
          <form
            id="scheduled-task-form"
            className="flex flex-col gap-stack-form"
            onSubmit={(e) => {
              e.preventDefault();
              create();
            }}
          >
            <Field label="Ad" required>
              <Input ref={nameRef} placeholder="Günlük özet" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
            </Field>
            <Field label="Talimatlar" required>
              <Textarea
                rows={5}
                placeholder="Bu görevin nasıl yürümesini istediğinizi yazın"
                value={form.instructions}
                onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))}
              />
            </Field>
            <div className="-mt-2 flex items-center justify-between">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="ghost" size="sm" aria-label={`İzin modu: ${current.label}`}>
                    {permission === "auto" ? <FastForwardIcon /> : <HandIcon />}
                    {current.label}
                    <ChevronDownIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-72">
                  <DropdownMenuLabel>İzin modu</DropdownMenuLabel>
                  {PERMISSION_MODES.map((m) => (
                    <DropdownMenuItem
                      key={m.id}
                      role="menuitemradio"
                      aria-checked={m.id === permission}
                      className="items-start py-1.5"
                      onSelect={() => touch(setPermission)(m.id)}
                    >
                      <span className="flex flex-1 flex-col">
                        <span>{m.label}</span>
                        <span className="text-caption text-on-surface-subtle">{m.description}</span>
                      </span>
                      {m.id === permission ? <CheckIcon className="mt-0.5 text-on-surface-brand" /> : null}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="ghost" size="sm" aria-label={`Model: ${model}`}>
                    {model}
                    <ChevronDownIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {MODEL_OPTIONS.map((m) => (
                    <DropdownMenuItem key={m} role="menuitemradio" aria-checked={m === model} onSelect={() => touch(setModel)(m)}>
                      <span className="flex-1">{m}</span>
                      {m === model ? <CheckIcon className="text-on-surface-brand" /> : null}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <p className="rounded-lg border border-line px-3 py-2.5 text-body-md text-on-surface-subtle">{PERMISSION_NOTE[permission]}</p>
            <div className="flex items-start gap-4">
              <Label className="mt-1.5 w-20 shrink-0">Tetikleyici</Label>
              <div className="flex flex-1 flex-col gap-2">
                {triggers.map((t, i) => (
                  <TriggerRow
                    key={t.id}
                    first={i === 0}
                    trigger={t}
                    onChange={touch((next: Trigger) => setTriggers((list) => list.map((x) => (x.id === t.id ? next : x))))}
                    onRemove={() => setTriggers((list) => list.filter((x) => x.id !== t.id))}
                  />
                ))}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Tetikleyici ekle">
                    <PlusIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72">
                  {TRIGGERS.filter((t) => t.id !== "schedule").map((t) => {
                    const TIcon = TRIGGER_ICON[t.id];
                    return (
                      <DropdownMenuItem key={t.id} className="items-start py-1.5" onSelect={() => touch(setTriggers)([...triggers, newTrigger(t.id)])}>
                        <TIcon className="mt-0.5" />
                        <span className="flex flex-col">
                          <span>{t.label}</span>
                          <span className="text-caption text-on-surface-subtle">{t.description}</span>
                        </span>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <Collapsible>
              <CollapsibleTrigger asChild>
                <Button type="button" variant="ghost" className="group/adv w-full justify-between px-2">
                  Gelişmiş ayarlar
                  <ChevronRightIcon className="transition-transform group-data-[state=open]/adv:rotate-90" />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <Tabs defaultValue="general" className="pt-2">
                  <TabsList aria-label="Gelişmiş ayarlar">
                    <TabsTrigger value="general">Genel</TabsTrigger>
                    <TabsTrigger value="connectors">Bağlayıcılar</TabsTrigger>
                    <TabsTrigger value="notifications">Bildirimler</TabsTrigger>
                  </TabsList>
                  <TabsContent value="general" className="flex items-center justify-between gap-4 py-2">
                    <div className="flex flex-col">
                      <Label htmlFor="task-repository">Depo</Label>
                      <span className="text-caption text-on-surface-subtle">Bir depo seçmek bunu bir kod görevi yapar.</span>
                    </div>
                    <Select value={repository} onValueChange={touch(setRepository)}>
                      <SelectTrigger id="task-repository" size="sm" className="w-auto">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {REPOSITORIES.map((r) => (
                          <SelectItem key={r} value={r}>
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TabsContent>
                  <TabsContent value="connectors" className="flex flex-col gap-1 py-2">
                    {CONNECTORS.map((c) => (
                      <label key={c.id} className="flex min-h-9 items-center justify-between gap-4 text-body-md">
                        <span className="flex flex-col">
                          {c.name}
                          <span className="text-caption text-on-surface-subtle">{c.description}</span>
                        </span>
                        <Switch
                          checked={connectors.includes(c.id)}
                          onCheckedChange={touch((on: boolean) => setConnectors((list) => (on ? [...list, c.id] : list.filter((x) => x !== c.id))))}
                        />
                      </label>
                    ))}
                  </TabsContent>
                  <TabsContent value="notifications" className="flex flex-col gap-1 py-2">
                    <label className="flex min-h-9 items-center justify-between gap-4 text-body-md">
                      Görev bitince bildir
                      <Switch checked={notify} onCheckedChange={touch(setNotify)} />
                    </label>
                    <label className="flex min-h-9 items-center justify-between gap-4 text-body-md">
                      Hata olursa e-posta gönder
                      <Switch checked={emailOnError} onCheckedChange={touch(setEmailOnError)} />
                    </label>
                  </TabsContent>
                </Tabs>
              </CollapsibleContent>
            </Collapsible>
            <p className={cn("flex items-start gap-2 text-caption text-on-surface-subtle")}>
              <CloudIcon className="mt-0.5 size-icon-sm shrink-0" />
              Bulutta çalışır, bilgisayarınız kapalıyken de. Bunu değiştirmek için görevi masaüstü uygulamasında düzenleyip “Bu bilgisayar gerekli”yi açın.
            </p>
          </form>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => requestClose(false)}>
              Vazgeç
            </Button>
            <Button type="submit" form="scheduled-task-form" disabled={!valid}>
              Oluştur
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
            <AlertDialogCancel>Düzenlemeye devam et</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => onOpenChange(false)}>
              Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
