import {
  Badge,
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  focusRing,
  Icon,
  Text,
} from "@kit/ui-native";
import {
  ArchiveIcon,
  BarChart3Icon,
  ClockIcon,
  CompassIcon,
  EllipsisIcon,
  FileTextIcon,
  FolderIcon,
  LayersIcon,
  ListFilterIcon,
  MessageCircleIcon,
  MessageCirclePlusIcon,
  MessagesSquareIcon,
  PaletteIcon,
  PinIcon,
  PlugIcon,
  PresentationIcon,
  SendIcon,
  ShapesIcon,
  SheetIcon,
  UserIcon,
  XIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react-native";
import * as React from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import type { AssistantPage } from "../../shared/assistant-demo";
import {
  entryActions,
  entrySubtitle,
  filterDefs,
  filterValues,
  highlight,
  parseStage,
  search,
  SEARCH_TABS,
  type EntryAction,
  type FilterDef,
  type NewKind,
  type SearchEntry,
  type SearchFilter,
  type SearchTab,
} from "../../shared/search-demo";

export interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenConversation: (index: number) => void;
  onNewChat: () => void;
  /** Opens a page of the app (a page result, a project, an artifact, a scheduled task). */
  onNavigate?: (page: AssistantPage) => void;
  /** "Yeni belge", "Yeni sunum", "Yeni tasarım": start a chat that makes one. */
  onCreate?: (kind: Exclude<NewKind, "chat">) => void;
  /** Sends what was typed as a new chat (a row under the results; there is no Tab key on touch screens). */
  onCompose?: (text: string) => void;
}

const KIND_ICON: Record<string, { icon: LucideIcon; tone?: string }> = {
  doc: { icon: FileTextIcon, tone: "text-on-surface-info" },
  slides: { icon: PresentationIcon, tone: "text-on-surface-warning" },
  sheet: { icon: SheetIcon, tone: "text-on-surface-positive" },
  design: { icon: PaletteIcon, tone: "text-on-surface-brand" },
  data: { icon: BarChart3Icon, tone: "text-on-surface-positive" },
  board: { icon: ShapesIcon, tone: "text-on-surface-warning" },
};
const PAGE_ICON: Record<string, LucideIcon> = {
  projects: FolderIcon,
  artifacts: LayersIcon,
  scheduled: ClockIcon,
  recents: MessagesSquareIcon,
  plugins: PlugIcon,
  explore: CompassIcon,
};
const FILTER_ICON: Record<string, LucideIcon> = {
  owner: UserIcon,
  date: ClockIcon,
  type: LayersIcon,
  archived: ArchiveIcon,
  actions: ZapIcon,
};

function entryIcon(e: SearchEntry): { icon: LucideIcon; tone?: string } {
  if (e.type === "artifact") return KIND_ICON[e.kind ?? "doc"] ?? KIND_ICON.doc!;
  if (e.type === "action") return e.creates === "chat" ? { icon: MessageCirclePlusIcon } : KIND_ICON[e.creates ?? "doc"]!;
  if (e.type === "project") return { icon: FolderIcon };
  if (e.type === "scheduled") return { icon: ClockIcon };
  if (e.type === "page") return { icon: PAGE_ICON[e.page ?? ""] ?? LayersIcon };
  if (e.type === "filter") return { icon: ListFilterIcon };
  return { icon: MessageCircleIcon };
}

function Row({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      className={cn("min-h-11 flex-row items-center gap-3 rounded-lg px-3 active:bg-overlay-pressed web:hover:bg-overlay-hover", focusRing)}
    >
      {children}
    </Pressable>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text variant="caption" className="px-3.5 pt-3 pb-2 text-on-surface-subtlest">
      {children}
    </Text>
  );
}

/** "Ara": the same search as the web palette (tabs, "/" filters, bold matches, a ⋯ menu per result), sized for touch. */
export function SearchDialog({ open, onOpenChange, onOpenConversation, onNewChat, onNavigate, onCreate, onCompose }: SearchDialogProps) {
  const [query, setQuery] = React.useState("");
  const [tab, setTab] = React.useState<SearchTab>("all");
  const [filters, setFilters] = React.useState<SearchFilter[]>([]);
  const [pinned, setPinned] = React.useState<ReadonlySet<string>>(new Set());
  const [unread, setUnread] = React.useState<ReadonlySet<string>>(new Set());
  const [removed, setRemoved] = React.useState<ReadonlySet<string>>(new Set());
  const [titles, setTitles] = React.useState<Record<string, string>>({});
  const [renaming, setRenaming] = React.useState<string | null>(null);
  const inputRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);

  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    setTab("all");
    setFilters([]);
    setRenaming(null);
  }, [open]);

  const stage = parseStage(query);
  const groups = stage.kind === "results" ? search(query, tab, filters, removed) : [];
  const defs = stage.kind === "filters" ? filterDefs(stage.text) : [];
  const values = stage.kind === "values" ? filterValues(stage.filter, stage.text) : [];
  const entries = groups.flatMap((g) => g.entries);
  const browsing = !query.trim() && !filters.length;

  const close = () => onOpenChange(false);
  const addFilter = (f: SearchFilter) => {
    setFilters((list) => [...list.filter((x) => x.key !== f.key), f]);
    setQuery("");
    inputRef.current?.focus();
  };
  const pickDef = (d: FilterDef) => {
    if (d.options.length) setQuery(`${d.word}:`);
    else addFilter({ key: d.key, value: "on", label: d.label });
    inputRef.current?.focus();
  };
  const openEntry = (e: SearchEntry) => {
    if (e.type === "filter" && e.filter) return addFilter(e.filter);
    close();
    if (e.type === "chat" && e.conversation !== undefined) onOpenConversation(e.conversation);
    else if (e.type === "action") e.creates === "chat" || !e.creates ? onNewChat() : onCreate?.(e.creates);
    else if (e.type === "page" && e.page) onNavigate?.(e.page);
    else if (e.type === "artifact") onNavigate?.("artifacts");
    else if (e.type === "project") onNavigate?.("projects");
    else if (e.type === "scheduled") onNavigate?.("scheduled");
  };
  const toggle = (set: ReadonlySet<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };
  const runAction = (e: SearchEntry, a: EntryAction) => {
    if (a.id === "open" || a.id === "new-tab") return openEntry(e);
    if (a.id === "pin") setPinned((s) => toggle(s, e.id));
    else if (a.id === "unread") setUnread((s) => toggle(s, e.id));
    else if (a.id === "delete") setRemoved((s) => new Set(s).add(e.id));
    else if (a.id === "rename") setRenaming(e.id);
  };

  const renderEntry = (e: SearchEntry) => {
    const { icon, tone } = entryIcon(e);
    const title = titles[e.id] ?? e.title;
    const actions = entryActions(e, pinned.has(e.id), unread.has(e.id));
    if (renaming === e.id)
      return (
        <View key={e.id} className="min-h-11 flex-row items-center gap-3 px-3">
          <Icon as={icon} className={tone} />
          <TextInput
            autoFocus
            aria-label="Yeni ad"
            defaultValue={title}
            selectTextOnFocus
            returnKeyType="done"
            onSubmitEditing={(ev) => {
              const v = ev.nativeEvent.text.trim();
              if (v) setTitles((t) => ({ ...t, [e.id]: v }));
              setRenaming(null);
            }}
            onBlur={() => setRenaming(null)}
            className="h-8 flex-1 rounded-sm bg-surface-1 px-2 text-body-md text-on-surface web:outline-none"
          />
        </View>
      );
    return (
      <View key={e.id} className="flex-row items-center">
        <View className="flex-1">
          <Row label={title} onPress={() => openEntry(e)}>
            <Icon as={icon} className={tone} />
            <View className="min-w-0 flex-1 flex-row items-center gap-1.5">
              {unread.has(e.id) ? <View aria-label="Okunmadı" className="size-2 rounded-full bg-brand-mark" /> : null}
              {e.type === "filter" ? (
                <>
                  <Text>Filtrele:</Text>
                  <Badge tone="info" className="self-center">
                    <Text>{e.title}</Text>
                  </Badge>
                </>
              ) : (
                <Text numberOfLines={1} className="shrink">
                  {highlight(title, query).map((p, i) => (
                    <Text key={i} className={p.match ? "font-semibold" : undefined}>
                      {p.text}
                    </Text>
                  ))}
                </Text>
              )}
              {e.type === "artifact" && e.detail ? <Text className="text-on-surface-subtle">· {e.detail}</Text> : null}
            </View>
            {pinned.has(e.id) ? <Icon as={PinIcon} aria-label="Sabitlendi" className="text-on-surface-subtlest" /> : null}
            {e.when && !browsing ? (
              <Text variant="caption" className="text-on-surface-subtlest">
                {e.when}
              </Text>
            ) : null}
          </Row>
        </View>
        {actions.length ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={`${title} için işlemler`}>
                <Icon as={EllipsisIcon} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel>
                <Text>{title}</Text>
                <Text variant="caption">{entrySubtitle(e)}</Text>
              </DropdownMenuLabel>
              {actions.map((a, i) => (
                <DropdownMenuItem key={a.id} variant={a.id === "delete" ? "destructive" : "default"} onPress={() => runAction(e, a)}>
                  <Text>{a.label}</Text>
                  <DropdownMenuShortcut>{String(i + 1)}</DropdownMenuShortcut>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </View>
    );
  };

  const empty = stage.kind === "results" ? !entries.length : stage.kind === "filters" ? !defs.length : !values.length;
  const narrowed = tab !== "all" || filters.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" hideClose className="gap-0 overflow-hidden bg-surface-popover p-0">
        <DialogTitle className="sr-only">Ara</DialogTitle>
        <DialogDescription className="sr-only">Sohbetlerde, çıktılarda ve projelerde arayın</DialogDescription>
        <View className="flex-row items-center gap-2 px-4 pt-3 pb-1">
          <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-1.5">
            {filters.map((f) => (
              <Pressable
                key={f.key}
                role="button"
                aria-label={`${f.label} filtresini kaldır`}
                onPress={() => {
                  setFilters((list) => list.filter((x) => x.key !== f.key));
                  inputRef.current?.focus();
                }}
                className={cn("min-h-6 justify-center", focusRing)}
              >
                <Badge tone="info" className="self-center pr-1">
                  <Text>{f.label}</Text>
                  <Icon as={XIcon} className="size-icon-sm text-on-surface-info" />
                </Badge>
              </Pressable>
            ))}
            <TextInput
              ref={inputRef}
              autoFocus
              aria-label="Ara"
              value={query}
              onChangeText={setQuery}
              onKeyPress={(ev) => {
                if (ev.nativeEvent.key === "Backspace" && !query && filters.length) setFilters((list) => list.slice(0, -1));
              }}
              autoCorrect={false}
              placeholder="Ara"
              returnKeyType="search"
              className="h-10 min-w-24 flex-1 text-body-lg text-on-surface placeholder:text-on-surface-subtlest web:outline-none"
            />
          </View>
          <Button variant="ghost" size="icon-sm" aria-label="Kapat" onPress={close}>
            <Icon as={XIcon} />
          </Button>
        </View>
        <View role="tablist" aria-label="Tür" className="flex-row flex-wrap gap-0.5 px-4 pb-2">
          {SEARCH_TABS.map((t) => (
            <Pressable
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onPress={() => setTab(t.id)}
              className={cn("h-8 justify-center rounded-md px-2.5 active:bg-overlay-pressed", tab === t.id && "bg-overlay-pressed", focusRing)}
            >
              <Text>{t.label}</Text>
            </Pressable>
          ))}
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" className="max-h-96 border-t border-line" contentContainerClassName="px-2 py-1.5">
          {empty ? (
            <View className="items-center gap-3 py-8">
              <Text className="text-on-surface-subtle">Sonuç bulunamadı</Text>
              {narrowed && stage.kind === "results" ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() => {
                    setTab("all");
                    setFilters([]);
                  }}
                >
                  <Text>Tümünde ara</Text>
                </Button>
              ) : null}
            </View>
          ) : stage.kind === "filters" ? (
            defs.map((d) => (
              <Row key={d.key} label={`Filtrele: ${d.label}`} onPress={() => pickDef(d)}>
                <Icon as={FILTER_ICON[d.key] ?? ListFilterIcon} />
                <Text>Filtrele:</Text>
                <Badge className="self-center">
                  <Text>{d.label}</Text>
                </Badge>
              </Row>
            ))
          ) : stage.kind === "values" ? (
            <View>
              <Heading>{stage.filter.label}</Heading>
              {values.map((o) => (
                <Row
                  key={o.value}
                  label={o.label}
                  onPress={() =>
                    addFilter({
                      key: stage.filter.key,
                      value: o.value,
                      label: o.label,
                    })
                  }
                >
                  <Text>{o.label}</Text>
                </Row>
              ))}
            </View>
          ) : (
            groups.map((g, i) => (
              <View key={g.heading ?? i} role="group">
                {g.heading ? <Heading>{g.heading}</Heading> : null}
                {g.entries.map(renderEntry)}
              </View>
            ))
          )}
          {onCompose && stage.kind === "results" && query.trim() ? (
            <Row
              label={`“${query.trim()}” ile yeni sohbet`}
              onPress={() => {
                const text = query.trim();
                close();
                onCompose(text);
              }}
            >
              <Icon as={SendIcon} />
              <Text numberOfLines={1} className="shrink">
                “{query.trim()}” ile yeni sohbet
              </Text>
            </Row>
          ) : null}
        </ScrollView>
      </DialogContent>
    </Dialog>
  );
}
