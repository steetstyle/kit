// The tools around the prompt box, after the reference app: the + menu, dictation with its settings, voice mode, the project,
// model and permission-mode pickers under the box, and the "/" menu. Everything is built from @kit/ui parts.
import {
  Button,
  ChatComposerButton,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  cn,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@kit/ui";
import {
  ArrowUpRightIcon,
  AtSignIcon,
  AudioLinesIcon,
  BrainIcon,
  CheckIcon,
  ChevronDownIcon,
  ExternalLinkIcon,
  FileTextIcon,
  GaugeIcon,
  LayoutDashboardIcon,
  MicIcon,
  MicOffIcon,
  MonitorIcon,
  PaletteIcon,
  PlugIcon,
  PlusIcon,
  PresentationIcon,
  ScrollTextIcon,
  SearchIcon,
  SettingsIcon,
  SquareIcon,
  TelescopeIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import * as React from "react";
import { PROJECTS, PLUGINS } from "../../shared/assistant-demo";
import {
  COMPOSER_SKILLS,
  DEVICES,
  DICTATION_SAMPLE,
  LANGUAGES,
  PERMISSION_MODES,
  type PermissionMode,
  SLASH_ITEMS,
  type SlashItem,
  VOICE_SCRIPT,
} from "../../shared/composer-demo";

// ---------------------------------------------------------------------------------------------------------------- + menu

export interface AddMenuProps {
  disabled?: boolean;
  onUpload: () => void;
  onOpenArtifacts: () => void;
  onOpenPlugins: () => void;
  /** Puts text in the prompt box: a skill ("/rapor-yazici ") or a starter sentence. */
  onInsert: (text: string) => void;
  research: boolean;
  onResearchChange: (on: boolean) => void;
  memory: boolean;
  onMemoryChange: (on: boolean) => void;
}

/** The + button: upload (⌘U), your artifacts, design systems, plugins, devices, research and memory. */
export function AddMenu({ disabled, onUpload, onOpenArtifacts, onOpenPlugins, onInsert, research, onResearchChange, memory, onMemoryChange }: AddMenuProps) {
  const [connectors, setConnectors] = React.useState(() => new Set(PLUGINS.filter((p) => p.kind === "Bağlayıcı" && p.installed).map((p) => p.id)));
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ChatComposerButton aria-label="Dosya, bağlayıcı ve daha fazlasını ekle" disabled={disabled}>
          <PlusIcon />
        </ChatComposerButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-52">
        <DropdownMenuItem onSelect={onUpload}>
          <UploadIcon />
          Yükle
          <DropdownMenuShortcut>⌘U</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onOpenArtifacts}>
          <AtSignIcon />
          Çıktılarınız
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <PaletteIcon />
            Tasarım sistemi
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-56">
            <DropdownMenuItem onSelect={onOpenPlugins}>
              <ExternalLinkIcon />
              Tasarım sistemlerini yönet
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => onInsert("Yeni bir tasarım sistemi oluşturalım: ")}>
              <PlusIcon />
              Yeni tasarım sistemi
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <PlugIcon />
            Eklentiler
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-56">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <PlugIcon />
                Bağlayıcılar
                <span className="ml-auto text-caption text-on-surface-subtle">{connectors.size}</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="min-w-48">
                {PLUGINS.filter((p) => p.kind === "Bağlayıcı").map((p) => (
                  <DropdownMenuCheckboxItem
                    key={p.id}
                    checked={connectors.has(p.id)}
                    onSelect={(e) => e.preventDefault()}
                    onCheckedChange={(on) =>
                      setConnectors((cur) => {
                        const next = new Set(cur);
                        if (on) next.add(p.id);
                        else next.delete(p.id);
                        return next;
                      })
                    }
                  >
                    {p.name}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            {COMPOSER_SKILLS.map((s) => (
              <DropdownMenuItem key={s} onSelect={() => onInsert(`/${s} `)}>
                <ScrollTextIcon />
                {s}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onOpenPlugins}>
              <PlugIcon />
              Eklenti ekle veya yönet
              <ArrowUpRightIcon className="ml-auto" />
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <MonitorIcon />
            Cihazlar
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="min-w-60">
            <DropdownMenuLabel>Görevler şurada çalışır</DropdownMenuLabel>
            {DEVICES.map((d) => (
              <DropdownMenuItem key={d.id} className="items-start py-1.5">
                <MonitorIcon className="mt-0.5" />
                <span className="flex flex-1 flex-col">
                  <span>{d.name}</span>
                  <span className="text-caption text-on-surface-subtle">{d.detail}</span>
                </span>
                <CheckIcon className="text-on-surface-brand" />
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem onSelect={onOpenPlugins}>
              <SettingsIcon />
              Bilgisayarları yönet
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        {/* On/off tools keep their icon on the left; the tick sits on the right, as in the reference app. */}
        <DropdownMenuItem role="menuitemcheckbox" aria-checked={research} onSelect={() => onResearchChange(!research)}>
          <TelescopeIcon />
          Araştırma
          {research ? <CheckIcon className="ml-auto text-on-surface-brand" /> : null}
        </DropdownMenuItem>
        <DropdownMenuItem role="menuitemcheckbox" aria-checked={memory} onSelect={(e) => (e.preventDefault(), onMemoryChange(!memory))}>
          <BrainIcon />
          Bellek
          {memory ? <CheckIcon className="ml-auto text-on-surface-brand" /> : null}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A turned-on tool shown next to + (Araştırma), with a button to turn it off. */
export function ToolChip({ label, icon, onRemove }: { label: string; icon: React.ReactNode; onRemove: () => void }) {
  return (
    <span className="flex h-control-sm items-center gap-1 rounded-full bg-brand-subtle pr-0.5 pl-2.5 text-caption text-on-surface [&_svg:not([class*='size-'])]:size-icon-sm">
      {icon}
      {label}
      <Button type="button" variant="ghost" size="icon-xs" className="rounded-full text-on-surface" aria-label={`${label} kapat`} onClick={onRemove}>
        <XIcon />
      </Button>
    </span>
  );
}

// ------------------------------------------------------------------------------------------------------------- dictation

/** Mic button and the settings chevron next to it. Dictation "hears" a sample sentence in the demo, then stops. */
export function Dictation({ onText, disabled }: { onText: (text: string) => void; disabled?: boolean }) {
  const [listening, setListening] = React.useState(false);
  const [language, setLanguage] = React.useState(LANGUAGES[0]!);
  const [level, setLevel] = React.useState(0);
  React.useEffect(() => {
    if (!listening) {
      setLevel(0);
      return;
    }
    const tick = window.setInterval(() => setLevel((l) => (l > 60 ? 20 : l + 15)), 150);
    const done = window.setTimeout(() => {
      setListening(false);
      onText(DICTATION_SAMPLE);
    }, 2400);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(done);
    };
  }, [listening, onText]);
  return (
    <span className="flex items-center">
      <ChatComposerButton
        aria-label={listening ? "Dikteyi durdur" : "Dikte et"}
        aria-pressed={listening}
        disabled={disabled}
        className={cn(listening && "bg-negative-subtle text-on-surface-negative hover:bg-negative-subtle")}
        onClick={() => setListening((l) => !l)}
      >
        {listening ? <SquareIcon className="size-icon-sm fill-current" /> : <MicIcon />}
      </ChatComposerButton>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-xs" className="text-on-surface-subtle" aria-label="Mikrofon ayarları" disabled={disabled}>
            <ChevronDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-56">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <MicIcon className="size-icon-sm text-on-surface-subtle" />
            <div role="meter" aria-label="Mikrofon düzeyi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={level} className="h-1 flex-1 overflow-hidden rounded-full bg-neutral-subtle">
              <div className="h-full rounded-full bg-chart-up" style={{ width: `${level}%` }} />
            </div>
          </div>
          <DropdownMenuLabel>{listening ? "Dinleniyor…" : "Varsayılan mikrofon"}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Dikte ayarları</DropdownMenuLabel>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              Dil
              <span className="ml-auto text-caption text-on-surface-subtle">{language}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
                {LANGUAGES.map((l) => (
                  <DropdownMenuRadioItem key={l} value={l}>
                    {l}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    </span>
  );
}

// ------------------------------------------------------------------------------------------------------------ voice mode

type VoiceState = "listening" | "thinking" | "speaking" | "muted";
const VOICE_STATUS: Record<VoiceState, string> = { listening: "Dinliyorum…", thinking: "Düşünüyorum…", speaking: "Konuşuyor…", muted: "Mikrofon kapalı" };

/**
 * Voice mode: a full conversation by voice. A breathing orb shows who is talking (it swells while Kit speaks), the
 * status is read out to screen readers, the transcript builds up under it, and mute / end sit at the bottom.
 */
export function VoiceMode({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [state, setState] = React.useState<VoiceState>("listening");
  const [heard, setHeard] = React.useState(0);
  const [muted, setMuted] = React.useState(false);
  React.useEffect(() => {
    if (!open) {
      setState("listening");
      setHeard(0);
      setMuted(false);
    }
  }, [open]);
  React.useEffect(() => {
    if (!open || muted) return;
    const steps: [number, () => void][] = [
      [1400, () => (setHeard(1), setState("thinking"))],
      [2400, () => (setHeard(2), setState("speaking"))],
      [4600, () => setState("listening")],
    ];
    const ids = steps.map(([ms, fn]) => window.setTimeout(fn, ms));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [open, muted]);
  const shown = muted ? "muted" : state;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="md" className="justify-items-center gap-6 py-10" hideClose>
        <DialogTitle className="sr-only">Sesli mod</DialogTitle>
        <DialogDescription className="sr-only">Kit ile sesli konuşun. Bitirmek için Bitir'e basın.</DialogDescription>
        <div data-voice-state={shown} className="flex size-40 items-center justify-center">
          {/* The orb is a mark (the theme's mark colour, as the greeting's sparkle), drawn as SVG so it can scale. */}
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            className={cn(
              "transition-all duration-500 motion-reduce:transition-none",
              shown === "speaking" ? "size-36 text-on-surface-mark motion-safe:animate-pulse" : shown === "thinking" ? "size-24 text-on-surface-mark motion-safe:animate-pulse" : shown === "muted" ? "size-20 text-on-surface-subtlest" : "size-28 text-on-surface-mark",
            )}
          >
            <circle cx="50" cy="50" r="50" className="fill-current" />
          </svg>
        </div>
        <p role="status" className="text-heading-sm text-on-surface">
          {VOICE_STATUS[shown]}
        </p>
        <ol aria-label="Konuşma dökümü" className="flex min-h-20 w-full flex-col gap-2 text-body">
          {VOICE_SCRIPT.slice(0, heard).map((line, i) => (
            <li key={i} className={cn(line.from === "user" ? "self-end rounded-lg bg-surface-3 px-3 py-1.5 text-on-surface" : "text-on-surface")}>
              {line.text}
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="icon-lg" className="rounded-full" aria-label={muted ? "Mikrofonu aç" : "Mikrofonu kapat"} aria-pressed={muted} onClick={() => setMuted((m) => !m)}>
            {muted ? <MicOffIcon /> : <MicIcon />}
          </Button>
          <Button variant="destructive" className="rounded-full px-5" onClick={() => onOpenChange(false)}>
            Bitir
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function VoiceModeButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <ChatComposerButton aria-label="Sesli modu kullan" onClick={onClick} disabled={disabled}>
      <AudioLinesIcon />
    </ChatComposerButton>
  );
}

// -------------------------------------------------------------------------------------------------------- project picker

/** "Proje ⌄": search the projects, pick one for this chat, or start a new one. */
export function ProjectPicker({ onNewProject, size = "sm", disabled }: { onNewProject: () => void; size?: "xs" | "sm"; disabled?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [project, setProject] = React.useState<string | null>(null);
  const q = query.trim().toLocaleLowerCase("tr-TR");
  const found = PROJECTS.filter((p) => p.name.toLocaleLowerCase("tr-TR").includes(q));
  const current = PROJECTS.find((p) => p.id === project);
  return (
    <Popover open={open} onOpenChange={(o) => (setOpen(o), o || setQuery(""))}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size={size} disabled={disabled} className={size === "xs" ? "text-footnote" : undefined}>
          {current ? current.name : "Proje"}
          <ChevronDownIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-1">
        <InputGroup className="mb-1 border-0 shadow-none">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput aria-label="Projelerde ara" placeholder="Projelerde ara" value={query} onChange={(e) => setQuery(e.target.value)} />
        </InputGroup>
        <div role="listbox" aria-label="Projeler" className="flex flex-col border-t border-line pt-1">
          {found.length === 0 ? <p className="px-2 py-1.5 text-caption text-on-surface-subtle">{q ? "Proje bulunamadı." : "Henüz proje yok."}</p> : null}
          {found.map((p) => (
            <button
              key={p.id}
              type="button"
              role="option"
              aria-selected={p.id === project}
              onClick={() => (setProject(p.id === project ? null : p.id), setOpen(false))}
              className="flex min-h-menu-item items-center gap-2 rounded-sm px-2 text-left text-body-md text-on-surface outline-none hover:bg-overlay-hover focus-visible:bg-overlay-hover"
            >
              <span className="flex-1 truncate">{p.name}</span>
              {p.id === project ? <CheckIcon className="size-icon-md text-on-surface-brand" /> : null}
            </button>
          ))}
          <button
            type="button"
            onClick={() => (setOpen(false), onNewProject())}
            className="flex min-h-menu-item items-center gap-2 rounded-sm px-2 text-left text-body-md text-on-surface outline-none hover:bg-overlay-hover focus-visible:bg-overlay-hover"
          >
            <PlusIcon className="size-icon-md" />
            Yeni proje
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// ------------------------------------------------------------------------------------------------------- permission mode

/** "Otomatik": how much Kit may do without asking. Each mode says what it means. */
export function PermissionMenu({ size = "sm", disabled }: { size?: "xs" | "sm"; disabled?: boolean }) {
  const [mode, setMode] = React.useState<PermissionMode>("auto");
  const current = PERMISSION_MODES.find((m) => m.id === mode)!;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size={size} disabled={disabled} aria-label={`İzin modu: ${current.label}`} className={size === "xs" ? "text-footnote" : undefined}>
          {current.label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>İzin modu</DropdownMenuLabel>
        {PERMISSION_MODES.map((m) => (
          <DropdownMenuItem key={m.id} role="menuitemradio" aria-checked={m.id === mode} className="items-start py-1.5" onSelect={() => setMode(m.id)}>
            <span className="flex flex-1 flex-col">
              <span>{m.label}</span>
              <span className="text-caption text-on-surface-subtle">{m.description}</span>
            </span>
            {m.id === mode ? <CheckIcon className="mt-0.5 text-on-surface-brand" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ------------------------------------------------------------------------------------------------------------ "/" menu

const SLASH_ICONS: Record<SlashItem["kind"], React.ComponentType<{ className?: string }>> = {
  upload: UploadIcon,
  usage: GaugeIcon,
  doc: FileTextIcon,
  slides: PresentationIcon,
  design: PaletteIcon,
  dashboard: LayoutDashboardIcon,
  skill: ScrollTextIcon,
};

/** The items that match "/<query>" in the prompt box. */
export function slashMatches(draft: string): SlashItem[] | null {
  if (!draft.startsWith("/") || /\s/.test(draft)) return null;
  const q = draft.slice(1).toLocaleLowerCase("tr-TR");
  return SLASH_ITEMS.filter((i) => i.label.toLocaleLowerCase("tr-TR").includes(q));
}

/**
 * The "/" list above the prompt box. Focus stays in the text box: ↑ / ↓ move the highlight, Enter or Tab picks,
 * Escape closes. The highlighted option is announced through aria-activedescendant on the box.
 */
export function SlashMenu({ items, active, onPick, onHover }: { items: SlashItem[]; active: number; onPick: (item: SlashItem) => void; onHover: (i: number) => void }) {
  return (
    <div
      id="slash-menu"
      role="listbox"
      aria-label="Beceriler ve eylemler"
      className="absolute bottom-full left-0 z-20 mb-2 flex max-h-64 w-64 flex-col overflow-y-auto rounded-md bg-surface-popover p-1 shadow-overlay ring-1 ring-line"
    >
      {items.length === 0 ? <p className="px-2 py-1.5 text-caption text-on-surface-subtle">Eşleşen yok</p> : null}
      {items.map((item, i) => {
        const Icon = SLASH_ICONS[item.kind];
        return (
          <div
            key={item.id}
            id={`slash-${item.id}`}
            role="option"
            aria-selected={i === active}
            onMouseEnter={() => onHover(i)}
            onMouseDown={(e) => {
              e.preventDefault();
              onPick(item);
            }}
            className={cn("flex min-h-menu-item cursor-default items-center gap-2 rounded-sm px-2 text-body-md text-on-surface", i === active && "bg-overlay-hover")}
          >
            <Icon className="size-icon-md text-on-surface-subtle" />
            {item.label}
          </div>
        );
      })}
    </div>
  );
}
