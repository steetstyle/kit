// The native prompt box, after the reference app and the same as the web PromptBox: + menu, dictation and its settings, voice
// mode, the "/" menu, attachments, and the project, model and permission-mode pickers. Built from @kit/ui-native parts.
import {
  Button,
  ChatAttachment,
  ChatComposer,
  ChatComposerBar,
  ChatComposerButton,
  ChatDisclaimer,
  cn,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DropdownMenu,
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
  Icon,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Text,
} from "@kit/ui-native";
import {
  ArrowUpRightIcon,
  AtSignIcon,
  AudioLinesIcon,
  BrainIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleIcon,
  ExternalLinkIcon,
  FileTextIcon,
  GaugeIcon,
  LayoutDashboardIcon,
  type LucideIcon,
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
} from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import { PLUGINS, PROJECTS } from "../../shared/assistant-demo";
import { MODELS } from "../../shared/chat-demo";
import {
  COMPOSER_SKILLS,
  DEVICES,
  DICTATION_SAMPLE,
  EFFORTS,
  fileDetail,
  LANGUAGES,
  OLDER_MODELS,
  PERMISSION_MODES,
  type PermissionMode,
  SLASH_ITEMS,
  type SlashItem,
  VOICE_SCRIPT,
} from "../../shared/composer-demo";

/** Phones have no file dialog in this demo (no picker dependency): "Yükle" attaches a sample file. */
const SAMPLE_FILE = { name: "aralik-faturasi.pdf", detail: fileDetail("aralik-faturasi.pdf", 248 * 1024) };

// React Native's Role type lacks the menu item roles that react-native-web renders (and screen readers announce).
const menuItemCheckbox = "menuitemcheckbox" as React.ComponentProps<typeof View>["role"];
const menuItemRadio = "menuitemradio" as React.ComponentProps<typeof View>["role"];

function Check({ on }: { on: boolean }) {
  return on ? <Icon as={CheckIcon} className="ml-auto text-on-surface-brand" /> : null;
}

// ---------------------------------------------------------------------------------------------------------------- + menu

interface AddMenuProps {
  disabled?: boolean;
  onUpload: () => void;
  onOpenArtifacts: () => void;
  onOpenPlugins: () => void;
  onInsert: (text: string) => void;
  research: boolean;
  onResearchChange: (on: boolean) => void;
  memory: boolean;
  onMemoryChange: (on: boolean) => void;
}

function AddMenu({ disabled, onUpload, onOpenArtifacts, onOpenPlugins, onInsert, research, onResearchChange, memory, onMemoryChange }: AddMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ChatComposerButton aria-label="Dosya, bağlayıcı ve daha fazlasını ekle" disabled={disabled}>
          <Icon as={PlusIcon} />
        </ChatComposerButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuItem onPress={onUpload}>
          <Icon as={UploadIcon} />
          <Text>Yükle</Text>
          <DropdownMenuShortcut>⌘U</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem onPress={onOpenArtifacts}>
          <Icon as={AtSignIcon} />
          <Text>Çıktılarınız</Text>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Icon as={PaletteIcon} />
            <Text>Tasarım sistemi</Text>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem onPress={onOpenPlugins}>
              <Icon as={ExternalLinkIcon} />
              <Text>Tasarım sistemlerini yönet</Text>
            </DropdownMenuItem>
            <DropdownMenuItem onPress={() => onInsert("Yeni bir tasarım sistemi oluşturalım: ")}>
              <Icon as={PlusIcon} />
              <Text>Yeni tasarım sistemi</Text>
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Icon as={PlugIcon} />
            <Text>Eklentiler</Text>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuLabel>{`Bağlayıcılar · ${PLUGINS.filter((p) => p.kind === "Bağlayıcı" && p.installed).length} açık`}</DropdownMenuLabel>
            {COMPOSER_SKILLS.map((s) => (
              <DropdownMenuItem key={s} onPress={() => onInsert(`/${s} `)}>
                <Icon as={ScrollTextIcon} />
                <Text>{s}</Text>
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem onPress={onOpenPlugins}>
              <Icon as={PlugIcon} />
              <Text>Eklenti ekle veya yönet</Text>
              <Icon as={ArrowUpRightIcon} className="ml-auto" />
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Icon as={MonitorIcon} />
            <Text>Cihazlar</Text>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuLabel>Görevler şurada çalışır</DropdownMenuLabel>
            {DEVICES.map((d) => (
              <DropdownMenuItem key={d.id} className="items-start py-1.5">
                <Icon as={MonitorIcon} className="mt-0.5" />
                <View className="flex-1">
                  <Text>{d.name}</Text>
                  <Text className="text-caption text-on-surface-subtle">{d.detail}</Text>
                </View>
                <Check on />
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem onPress={onOpenPlugins}>
              <Icon as={SettingsIcon} />
              <Text>Bilgisayarları yönet</Text>
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem role={menuItemCheckbox} aria-checked={research} onPress={() => onResearchChange(!research)}>
          <Icon as={TelescopeIcon} />
          <Text>Araştırma</Text>
          <Check on={research} />
        </DropdownMenuItem>
        <DropdownMenuItem role={menuItemCheckbox} aria-checked={memory} closeOnPress={false} onPress={() => onMemoryChange(!memory)}>
          <Icon as={BrainIcon} />
          <Text>Bellek</Text>
          <Check on={memory} />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ToolChip({ label, icon, onRemove }: { label: string; icon: LucideIcon; onRemove: () => void }) {
  return (
    <View className="h-control-sm flex-row items-center gap-1 rounded-full bg-brand-subtle pr-0.5 pl-2.5">
      <Icon as={icon} className="size-icon-sm text-on-surface" />
      <Text className="text-caption text-on-surface">{label}</Text>
      <Button variant="ghost" size="icon-xs" className="rounded-full" aria-label={`${label} kapat`} onPress={onRemove}>
        <Icon as={XIcon} className="text-on-surface" />
      </Button>
    </View>
  );
}

// ------------------------------------------------------------------------------------------------------------- dictation

function Dictation({ onText, disabled }: { onText: (text: string) => void; disabled?: boolean }) {
  const [listening, setListening] = React.useState(false);
  const [language, setLanguage] = React.useState(LANGUAGES[0]!);
  React.useEffect(() => {
    if (!listening) return;
    const done = setTimeout(() => {
      setListening(false);
      onText(DICTATION_SAMPLE);
    }, 2400);
    return () => clearTimeout(done);
  }, [listening, onText]);
  return (
    <View className="flex-row items-center">
      <ChatComposerButton
        aria-label={listening ? "Dikteyi durdur" : "Dikte et"}
        aria-pressed={listening}
        disabled={disabled}
        className={cn(listening && "bg-negative-subtle")}
        onPress={() => setListening((l) => !l)}
      >
        {listening ? <Icon as={SquareIcon} className="size-icon-sm fill-current text-on-surface-negative" /> : <Icon as={MicIcon} />}
      </ChatComposerButton>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-xs" aria-label="Mikrofon ayarları" disabled={disabled}>
            <Icon as={ChevronDownIcon} className="text-on-surface-subtle" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <View className="flex-row items-center gap-2 px-2 py-1.5">
            <Icon as={MicIcon} className="size-icon-sm text-on-surface-subtle" />
            <View role="meter" aria-label="Mikrofon düzeyi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={listening ? 45 : 0} className="h-1 flex-1 overflow-hidden rounded-full bg-neutral-subtle">
              <View className="h-full rounded-full bg-chart-up" style={{ width: listening ? "45%" : "0%" }} />
            </View>
          </View>
          <DropdownMenuLabel>{listening ? "Dinleniyor…" : "Varsayılan mikrofon"}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Dikte ayarları</DropdownMenuLabel>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Text>Dil</Text>
              <Text className="ml-auto text-caption text-on-surface-subtle">{language}</Text>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
                {LANGUAGES.map((l) => (
                  <DropdownMenuRadioItem key={l} value={l}>
                    <Text>{l}</Text>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    </View>
  );
}

// ------------------------------------------------------------------------------------------------------------ voice mode

type VoiceState = "listening" | "thinking" | "speaking" | "muted";
const VOICE_STATUS: Record<VoiceState, string> = { listening: "Dinliyorum…", thinking: "Düşünüyorum…", speaking: "Konuşuyor…", muted: "Mikrofon kapalı" };
const ORB: Record<VoiceState, string> = { listening: "size-32", thinking: "size-28", speaking: "size-40", muted: "size-24" };

/** Voice mode (see web): the orb in the theme's mark colour swells while Kit speaks; mute and end at the bottom. */
function VoiceMode({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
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
    const ids = steps.map(([ms, fn]) => setTimeout(fn, ms));
    return () => ids.forEach((id) => clearTimeout(id));
  }, [open, muted]);
  const shown = muted ? "muted" : state;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="items-center gap-6 py-10">
        <DialogTitle className="sr-only">Sesli mod</DialogTitle>
        <DialogDescription className="sr-only">Kit ile sesli konuşun. Bitirmek için Bitir'e basın.</DialogDescription>
        <View aria-hidden className="size-40 items-center justify-center">
          <Icon as={CircleIcon} strokeWidth={0} className={cn(ORB[shown], "fill-current", shown === "muted" ? "text-on-surface-subtlest" : "text-on-surface-mark")} />
        </View>
        <Text role="status" aria-live="polite" className="text-heading-sm">
          {VOICE_STATUS[shown]}
        </Text>
        <View aria-label="Konuşma dökümü" className="min-h-20 w-full gap-2">
          {VOICE_SCRIPT.slice(0, heard).map((line, i) => (
            <Text key={i} className={cn("text-body", line.from === "user" && "self-end rounded-lg bg-surface-3 px-3 py-1.5")}>
              {line.text}
            </Text>
          ))}
        </View>
        <View className="flex-row items-center gap-3">
          <Button variant="secondary" size="icon-lg" className="rounded-full" aria-label={muted ? "Mikrofonu aç" : "Mikrofonu kapat"} aria-pressed={muted} onPress={() => setMuted((m) => !m)}>
            <Icon as={muted ? MicOffIcon : MicIcon} />
          </Button>
          <Button variant="destructive" className="rounded-full px-5" onPress={() => onOpenChange(false)}>
            <Text>Bitir</Text>
          </Button>
        </View>
      </DialogContent>
    </Dialog>
  );
}

// --------------------------------------------------------------------------------------------------------------- pickers

function ProjectPicker({ onNewProject, disabled }: { onNewProject: () => void; disabled?: boolean }) {
  const [query, setQuery] = React.useState("");
  const [project, setProject] = React.useState<string | null>(null);
  const q = query.trim().toLocaleLowerCase("tr-TR");
  const found = PROJECTS.filter((p) => p.name.toLocaleLowerCase("tr-TR").includes(q));
  const current = PROJECTS.find((p) => p.id === project);
  const triggerRef = React.useRef<React.ComponentRef<typeof PopoverTrigger>>(null);
  const close = () => triggerRef.current?.close?.();
  return (
    <Popover onOpenChange={(o) => o || setQuery("")}>
      <PopoverTrigger ref={triggerRef} asChild>
        <Button variant="ghost" size="sm" disabled={disabled}>
          <Text>{current ? current.name : "Proje"}</Text>
          <Icon as={ChevronDownIcon} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-1">
        <InputGroup className="mb-1 border-0">
          <InputGroupAddon>
            <Icon as={SearchIcon} className="text-on-surface-subtle" />
          </InputGroupAddon>
          <InputGroupInput aria-label="Projelerde ara" placeholder="Projelerde ara" value={query} onChangeText={setQuery} />
        </InputGroup>
        <View role="list" aria-label="Projeler" className="border-t border-line pt-1">
          {found.length === 0 ? <Text className="px-2 py-1.5 text-caption text-on-surface-subtle">{q ? "Proje bulunamadı." : "Henüz proje yok."}</Text> : null}
          {found.map((p) => (
            <Pressable
              key={p.id}
              role="button"
              aria-selected={p.id === project}
              onPress={() => (setProject(p.id === project ? null : p.id), close())}
              className="min-h-menu-item flex-row items-center gap-2 rounded-sm px-2 active:bg-overlay-pressed web:hover:bg-overlay-hover"
            >
              <Text className="flex-1 text-body-md" numberOfLines={1}>
                {p.name}
              </Text>
              <Check on={p.id === project} />
            </Pressable>
          ))}
          <Pressable role="button" onPress={() => (close(), onNewProject())} className="min-h-menu-item flex-row items-center gap-2 rounded-sm px-2 active:bg-overlay-pressed web:hover:bg-overlay-hover">
            <Icon as={PlusIcon} />
            <Text className="text-body-md">Yeni proje</Text>
          </Pressable>
        </View>
      </PopoverContent>
    </Popover>
  );
}

/** "Derin 5.5 Orta": the model with its effort; effort and older models open under their row (see web). */
export function ModelPicker({ size, disabled }: { size: "xs" | "sm"; disabled?: boolean }) {
  const [model, setModel] = React.useState(MODELS[0]!.label);
  const [effort, setEffort] = React.useState("Orta");
  const text = size === "xs" ? "text-footnote" : undefined;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size={size} disabled={disabled} aria-label={`Model: ${model} ${effort}`}>
          <Text className={text}>{model}</Text>
          <Text className={cn(text, "text-on-surface-subtle")}>{effort}</Text>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        {MODELS.map((m) => (
          <DropdownMenuItem key={m.id} role={menuItemRadio} aria-checked={m.label === model} className="py-1.5" onPress={() => setModel(m.label)}>
            <View className="flex-1">
              <Text>{m.label}</Text>
              <Text className="text-caption text-on-surface-subtle">{m.description}</Text>
            </View>
            <Check on={m.label === model} />
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Text>Efor</Text>
            <Text className="ml-auto text-caption text-on-surface-subtle">{effort}</Text>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={effort} onValueChange={setEffort}>
              {EFFORTS.map((e) => (
                <DropdownMenuRadioItem key={e} value={e}>
                  <Text>{e}</Text>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Text>Diğer modeller</Text>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={model} onValueChange={setModel}>
              {OLDER_MODELS.map((m) => (
                <DropdownMenuRadioItem key={m} value={m}>
                  <Text>{m}</Text>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <Text className="px-2 pt-1 pb-1.5 text-caption text-on-surface-subtle">Efor, yanıt vermeden önce ne kadar düşüneceğini belirler.</Text>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function PermissionMenu({ size = "sm", disabled }: { size?: "xs" | "sm"; disabled?: boolean }) {
  const [mode, setMode] = React.useState<PermissionMode>("auto");
  const current = PERMISSION_MODES.find((m) => m.id === mode)!;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size={size} disabled={disabled} aria-label={`İzin modu: ${current.label}`}>
          <Text className={size === "xs" ? "text-footnote" : undefined}>{current.label}</Text>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>İzin modu</DropdownMenuLabel>
        {PERMISSION_MODES.map((m) => (
          <DropdownMenuItem key={m.id} role={menuItemRadio} aria-checked={m.id === mode} className="items-start py-1.5" onPress={() => setMode(m.id)}>
            <View className="flex-1">
              <Text>{m.label}</Text>
              <Text className="text-caption text-on-surface-subtle">{m.description}</Text>
            </View>
            <Check on={m.id === mode} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ------------------------------------------------------------------------------------------------------------ "/" menu

const SLASH_ICONS: Record<SlashItem["kind"], LucideIcon> = {
  upload: UploadIcon,
  usage: GaugeIcon,
  doc: FileTextIcon,
  slides: PresentationIcon,
  design: PaletteIcon,
  dashboard: LayoutDashboardIcon,
  skill: ScrollTextIcon,
};

function slashMatches(draft: string): SlashItem[] | null {
  if (!draft.startsWith("/") || /\s/.test(draft)) return null;
  const q = draft.slice(1).toLocaleLowerCase("tr-TR");
  return SLASH_ITEMS.filter((i) => i.label.toLocaleLowerCase("tr-TR").includes(q));
}

/** The "/" list above the box; on phones a tap picks (there are no arrow keys). */
function SlashMenu({ items, onPick }: { items: SlashItem[]; onPick: (item: SlashItem) => void }) {
  return (
    <View role="list" aria-label="Beceriler ve eylemler" className="absolute bottom-full left-0 z-20 mb-2 max-h-64 w-64 rounded-md border border-line bg-surface-popover p-1 shadow-overlay">
      {items.length === 0 ? <Text className="px-2 py-1.5 text-caption text-on-surface-subtle">Eşleşen yok</Text> : null}
      {items.map((item) => (
        <Pressable key={item.id} role="button" onPress={() => onPick(item)} className="min-h-menu-item flex-row items-center gap-2 rounded-sm px-2 active:bg-overlay-pressed web:hover:bg-overlay-hover">
          <Icon as={SLASH_ICONS[item.kind]} className="text-on-surface-subtle" />
          <Text className="text-body-md">{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// ------------------------------------------------------------------------------------------------------------ PromptBox

export interface PromptBoxProps {
  layout: "stacked" | "inline";
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (value: string) => void;
  running?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  onOpenArtifacts?: () => void;
  onOpenPlugins?: () => void;
  onNewProject?: () => void;
}

const noop = () => {};

/** The reference prompt box with every tool working (see the web PromptBox). */
export function PromptBox({ layout, value, onValueChange, onSubmit, running = false, onStop, disabled = false, onOpenArtifacts = noop, onOpenPlugins = noop, onNewProject = noop }: PromptBoxProps) {
  const stacked = layout === "stacked";
  const [files, setFiles] = React.useState<{ name: string; detail: string }[]>([]);
  const [research, setResearch] = React.useState(false);
  const [memory, setMemory] = React.useState(true);
  const [voice, setVoice] = React.useState(false);
  const valueRef = React.useRef(value);
  valueRef.current = value;
  const append = React.useCallback((text: string) => onValueChange(valueRef.current.trim() ? `${valueRef.current.trimEnd()} ${text}` : text), [onValueChange]);
  const upload = () => setFiles((cur) => [...cur, SAMPLE_FILE]);
  const slash = disabled ? null : slashMatches(value);
  const pick = (item: SlashItem) => {
    if (item.id === "upload") {
      onValueChange("");
      upload();
    } else onValueChange(`/${item.label.toLocaleLowerCase("tr-TR")} `);
  };

  const addMenu = (
    <AddMenu
      disabled={disabled}
      onUpload={upload}
      onOpenArtifacts={onOpenArtifacts}
      onOpenPlugins={onOpenPlugins}
      onInsert={onValueChange}
      research={research}
      onResearchChange={setResearch}
      memory={memory}
      onMemoryChange={setMemory}
    />
  );
  const researchChip = research ? <ToolChip label="Araştırma" icon={TelescopeIcon} onRemove={() => setResearch(false)} /> : null;
  const voiceButton = (
    <ChatComposerButton aria-label="Sesli modu kullan" disabled={disabled} onPress={() => setVoice(true)}>
      <Icon as={AudioLinesIcon} />
    </ChatComposerButton>
  );
  const dictation = <Dictation disabled={disabled} onText={append} />;

  return (
    <View className="w-full">
      <View className="relative w-full">
        {slash ? <SlashMenu items={slash} onPick={pick} /> : null}
        <ChatComposer
          layout={layout}
          value={value}
          onValueChange={onValueChange}
          onSubmit={(v) => {
            onSubmit(v);
            setFiles([]);
          }}
          running={running}
          onStop={onStop}
          disabled={disabled}
          sendWhenEmpty={stacked ? "hidden" : "disabled"}
          placeholder={stacked ? "Size nasıl yardımcı olabilirim?" : "Yanıtla"}
          label={stacked ? "Mesajınızı yazın" : "Yanıtla"}
          sendLabel="Mesajı gönder"
          stopLabel="Durdur"
          header={
            files.length > 0 ? (
              <View className="flex-row flex-wrap gap-2 px-1 pt-1">
                {files.map((f, i) => (
                  <ChatAttachment key={`${f.name}-${i}`} name={f.name} detail={f.detail} removeLabel="Kaldır" onRemove={() => setFiles((cur) => cur.filter((_, j) => j !== i))} />
                ))}
              </View>
            ) : undefined
          }
          leading={
            stacked ? (
              <>
                {addMenu}
                {researchChip}
              </>
            ) : undefined
          }
          trailing={
            stacked ? (
              value.trim() ? (
                <>
                  {voiceButton}
                  {dictation}
                </>
              ) : (
                <>
                  {dictation}
                  {voiceButton}
                </>
              )
            ) : undefined
          }
        />
      </View>
      {stacked ? (
        <ChatComposerBar>
          <ProjectPicker onNewProject={onNewProject} disabled={disabled} />
          <View className="ml-auto flex-row items-center">
            <ModelPicker size="sm" disabled={disabled} />
            <PermissionMenu disabled={disabled} />
          </View>
        </ChatComposerBar>
      ) : (
        <ChatComposerBar className="gap-0.5">
          {addMenu}
          {dictation}
          {researchChip}
          <ChatDisclaimer className="flex-1">Kit yapay zekâdır ve hata yapabilir.</ChatDisclaimer>
          <ModelPicker size="xs" disabled={disabled} />
          <PermissionMenu size="xs" disabled={disabled} />
        </ChatComposerBar>
      )}
      <VoiceMode open={voice} onOpenChange={setVoice} />
    </View>
  );
}
