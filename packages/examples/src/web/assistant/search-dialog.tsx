import {
  Badge,
  Button,
  cn,
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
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
  Kbd,
} from "@kit/ui";
import {
  ArchiveIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BarChart3Icon,
  ClockIcon,
  CompassIcon,
  CornerDownLeftIcon,
  EllipsisIcon,
  FileTextIcon,
  FolderIcon,
  LayersIcon,
  ListFilterIcon,
  MessageCircleIcon,
  MessageCirclePlusIcon,
  MessagesSquareIcon,
  PaletteIcon,
  PaperclipIcon,
  PinIcon,
  PlugIcon,
  PresentationIcon,
  ShapesIcon,
  SheetIcon,
  UserIcon,
  XIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import * as React from "react";
import { ARTIFACTS, type AssistantPage } from "../../shared/assistant-demo";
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
  /** Tab switches the box to writing a message; Enter sends it as a new chat. */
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

/** Bold letters where the query matched. */
function Highlighted({ text, query }: { text: string; query: string }) {
  return (
    <>
      {highlight(text, query).map((p, i) =>
        p.match ? (
          <strong key={i} className="font-semibold">
            {p.text}
          </strong>
        ) : (
          <React.Fragment key={i}>{p.text}</React.Fragment>
        ),
      )}
    </>
  );
}

function Hint({ label, keys }: { label: string; keys: React.ReactNode[] }) {
  return (
    <span className="flex items-center gap-1.5">
      {label}
      <span className="flex items-center gap-0.5">
        {keys.map((k, i) => (
          <Kbd key={i}>{k}</Kbd>
        ))}
      </span>
    </span>
  );
}

const ICON_KEY = "size-icon-sm";

/**
 * "Ara" (⌘K), laid out like the reference app's search: tabs by type (← → switch them), "/" opens the filters and "tarih:" their values,
 * results with the matched letters in bold, a menu per result (⌥↵ or ⋯, keys 1–6 pick), and Tab turns the box into a new message.
 */
export function SearchDialog({ open, onOpenChange, onOpenConversation, onNewChat, onNavigate, onCreate, onCompose }: SearchDialogProps) {
  const [query, setQuery] = React.useState("");
  const [tab, setTab] = React.useState<SearchTab>("all");
  const [filters, setFilters] = React.useState<SearchFilter[]>([]);
  const [compose, setCompose] = React.useState(false);
  const [selected, setSelected] = React.useState("");
  const [menuFor, setMenuFor] = React.useState<string | null>(null);
  const [pinned, setPinned] = React.useState<ReadonlySet<string>>(new Set());
  const [unread, setUnread] = React.useState<ReadonlySet<string>>(new Set());
  const [removed, setRemoved] = React.useState<ReadonlySet<string>>(new Set());
  const [titles, setTitles] = React.useState<Record<string, string>>({});
  const [renaming, setRenaming] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const renamingRef = React.useRef(false);
  // The input is ours (chips sit beside it), so point it at cmdk's listbox by hand.
  const [listId, setListId] = React.useState<string>();

  // A fresh box every time it opens; pins, renames and deletions stay for the session.
  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    setTab("all");
    setFilters([]);
    setCompose(false);
    setMenuFor(null);
    setRenaming(null);
  }, [open]);

  const stage = parseStage(query);
  const groups = React.useMemo(() => (stage.kind === "results" ? search(query, tab, filters, removed) : []), [stage.kind, query, tab, filters, removed]);
  const defs = stage.kind === "filters" ? filterDefs(stage.text) : [];
  const values = stage.kind === "values" ? filterValues(stage.filter, stage.text) : [];
  const entries = groups.flatMap((g) => g.entries);
  const firstId =
    stage.kind === "filters"
      ? defs[0]
        ? `def-${defs[0].key}`
        : ""
      : stage.kind === "values"
        ? values[0]
          ? `val-${values[0].value}`
          : ""
        : (entries[0]?.id ?? "");
  // Keep the first row highlighted whenever the list changes, as cmdk does for its own search.
  React.useEffect(() => setSelected(firstId), [firstId, query, tab, filters]);

  const browsing = !query.trim() && !filters.length;
  const gridOfArtifacts = tab === "artifacts" && browsing;
  const selectedEntry = entries.find((e) => e.id === selected);
  const pinnedOf = (e: SearchEntry) => pinned.has(e.id);
  const unreadOf = (e: SearchEntry) => unread.has(e.id);
  const actionsOf = (e: SearchEntry) => entryActions(e, pinnedOf(e), unreadOf(e));

  React.useEffect(() => {
    if (renaming === null) renamingRef.current = false;
  }, [renaming]);
  React.useLayoutEffect(() => {
    // kit-allow: a DOM selector, not a class
    setListId(rootRef.current?.querySelector("[cmdk-list]")?.id);
  });

  const close = () => onOpenChange(false);
  const focusInput = () => requestAnimationFrame(() => inputRef.current?.focus());

  const addFilter = (f: SearchFilter) => {
    setFilters((list) => [...list.filter((x) => x.key !== f.key), f]);
    setQuery("");
    focusInput();
  };
  const pickDef = (d: FilterDef) => {
    if (d.options.length) setQuery(`${d.word}:`);
    else addFilter({ key: d.key, value: "on", label: d.label });
    focusInput();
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
    setMenuFor(null);
    if (a.id === "open" || a.id === "new-tab") return openEntry(e);
    if (a.id === "pin") setPinned((s) => toggle(s, e.id));
    else if (a.id === "unread") setUnread((s) => toggle(s, e.id));
    else if (a.id === "delete") setRemoved((s) => new Set(s).add(e.id));
    else if (a.id === "rename") {
      renamingRef.current = true;
      setRenaming(e.id);
    }
  };

  const onInputKeyDown = (ev: React.KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === "Tab" && !ev.shiftKey && onCompose) {
      ev.preventDefault();
      setCompose(true);
    } else if ((ev.key === "ArrowLeft" || ev.key === "ArrowRight") && !query) {
      ev.preventDefault();
      const i = SEARCH_TABS.findIndex((t) => t.id === tab);
      const next = SEARCH_TABS[(i + (ev.key === "ArrowRight" ? 1 : SEARCH_TABS.length - 1)) % SEARCH_TABS.length]!;
      setTab(next.id);
    } else if (ev.key === "Backspace" && !query && filters.length) {
      ev.preventDefault();
      setFilters((list) => list.slice(0, -1));
    } else if (ev.key === "Enter" && ev.altKey) {
      ev.preventDefault();
      ev.stopPropagation();
      if (selectedEntry && actionsOf(selectedEntry).length) setMenuFor(selectedEntry.id);
    }
  };

  const row = "min-h-9 gap-3 rounded-lg px-3 [&_svg]:size-icon-md";

  const renderEntry = (e: SearchEntry) => {
    const { icon: Icon, tone } = entryIcon(e);
    const actions = actionsOf(e);
    const isSelected = selected === e.id;
    const title = titles[e.id] ?? e.title;
    if (renaming === e.id)
      return (
        <div key={e.id} className={cn("flex items-center", row)}>
          <Icon className={cn("size-icon-md shrink-0", tone)} />
          <input
            autoFocus
            aria-label="Yeni ad"
            defaultValue={title}
            onFocus={(ev) => ev.currentTarget.select()}
            onKeyDown={(ev) => {
              ev.stopPropagation();
              if (ev.key === "Enter") {
                const v = ev.currentTarget.value.trim();
                if (v) setTitles((t) => ({ ...t, [e.id]: v }));
                setRenaming(null);
                focusInput();
              } else if (ev.key === "Escape") {
                ev.preventDefault();
                setRenaming(null);
                focusInput();
              }
            }}
            onBlur={() => {
              renamingRef.current = false;
              setRenaming(null);
            }}
            className={cn("h-7 flex-1 rounded-sm bg-surface-1 px-2 text-body-md text-on-surface outline-none", focusRing)}
          />
        </div>
      );
    return (
      <CommandItem key={e.id} value={e.id} onSelect={() => openEntry(e)} aria-keyshortcuts={actions.length ? "Alt+Enter" : undefined} className={row}>
        <Icon className={tone} />
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          {unreadOf(e) ? <span aria-label="Okunmadı" className="size-2 shrink-0 rounded-full bg-brand-mark" /> : null}
          <span className="truncate">
            {e.type === "filter" && e.filter ? (
              <>
                Filtrele:{" "}
                <Badge tone="info" className="ml-0.5">
                  {e.title}
                </Badge>
              </>
            ) : (
              <Highlighted text={title} query={query} />
            )}
          </span>
          {e.detail && e.type === "artifact" && !gridOfArtifacts ? <span className="shrink-0 text-on-surface-subtle">· {e.detail}</span> : null}
        </span>
        {pinnedOf(e) && !isSelected ? <PinIcon aria-label="Sabitlendi" className="text-on-surface-subtlest" /> : null}
        {!isSelected && e.when && !browsing ? <span className="shrink-0 text-caption text-on-surface-subtlest">{e.when}</span> : null}
        {isSelected ? (
          <span className="flex shrink-0 items-center gap-1.5">
            {actions.length ? (
              <DropdownMenu open={menuFor === e.id} onOpenChange={(o) => setMenuFor(o ? e.id : null)}>
                <DropdownMenuTrigger asChild>
                  {/* Pointer only, like the reference app's ⋯: a button inside an option would nest controls; keyboards use ⌥↵. */}
                  <span
                    aria-hidden
                    data-slot="result-menu"
                    className="flex size-control-xs items-center justify-center rounded-sm text-on-surface hover:bg-overlay-hover"
                    onClick={(ev) => ev.stopPropagation()}
                    onPointerDown={(ev) => ev.stopPropagation()}
                  >
                    <EllipsisIcon />
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="right"
                  align="start"
                  sideOffset={16}
                  className="w-56"
                  onCloseAutoFocus={(ev) => {
                    ev.preventDefault();
                    if (!renamingRef.current) inputRef.current?.focus();
                  }}
                  onKeyDown={(ev) => {
                    const n = Number(ev.key);
                    const a = actions[n - 1];
                    if (n >= 1 && a) {
                      ev.preventDefault();
                      runAction(e, a);
                    }
                  }}
                >
                  <DropdownMenuLabel className="flex flex-col">
                    <span className="truncate text-body-md text-on-surface">{title}</span>
                    <span className="text-caption text-on-surface-subtle">{entrySubtitle(e)}</span>
                  </DropdownMenuLabel>
                  {actions.map((a, i) => (
                    <DropdownMenuItem key={a.id} variant={a.id === "delete" ? "destructive" : "default"} onSelect={() => runAction(e, a)}>
                      {a.label}
                      <DropdownMenuShortcut>{i + 1}</DropdownMenuShortcut>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
            <span aria-hidden className="flex size-6 items-center justify-center rounded-sm bg-inverse text-on-inverse">
              <CornerDownLeftIcon className="size-icon-sm" />
            </span>
          </span>
        ) : null}
      </CommandItem>
    );
  };

  const renderArtifact = (e: SearchEntry) => {
    const a = ARTIFACTS.find((x) => `artifact-${x.id}` === e.id);
    return (
      <CommandItem key={e.id} value={e.id} onSelect={() => openEntry(e)} className="flex-col items-stretch gap-1.5 rounded-lg p-2">
        <span className="flex aspect-4/3 items-end overflow-hidden rounded-md bg-surface-3 px-3 pt-3">
          <span className="flex h-full w-full flex-col gap-1 overflow-hidden rounded-t-sm bg-surface-popover p-2 shadow-raised">
            {a?.preview.map((line, i) => (
              <span key={line} className={cn("truncate", i ? "text-footnote text-on-surface-subtle" : "font-heading text-caption text-on-surface")}>
                {line}
              </span>
            ))}
          </span>
        </span>
        <span className="truncate text-body-md">{titles[e.id] ?? e.title}</span>
        <span className="text-caption text-on-surface-subtle">{e.when}</span>
      </CommandItem>
    );
  };

  const submitCompose = () => {
    const text = query.trim();
    if (!text) return;
    close();
    onCompose?.(text);
  };

  const empty = stage.kind === "results" ? !entries.length : stage.kind === "filters" ? !defs.length : !values.length;
  const narrowed = tab !== "all" || filters.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        hideClose
        aria-describedby={undefined}
        className="mt-26 gap-0 self-start overflow-hidden bg-surface-popover p-0"
        onOpenAutoFocus={(ev) => {
          ev.preventDefault();
          inputRef.current?.focus();
        }}
      >
        <DialogTitle className="sr-only">Ara</DialogTitle>
        <DialogDescription className="sr-only">Sohbetlerde, çıktılarda ve projelerde arayın ya da yeni bir mesaj yazın</DialogDescription>
        {compose ? (
          <form
            className="flex flex-col"
            onSubmit={(ev) => {
              ev.preventDefault();
              submitCompose();
            }}
          >
            <div className="flex flex-col gap-2 px-6 pt-4 pb-3">
              <textarea
                autoFocus
                aria-label="Mesajınızı yazın"
                rows={2}
                value={query}
                onChange={(ev) => setQuery(ev.target.value)}
                onFocus={(ev) => ev.currentTarget.setSelectionRange(ev.currentTarget.value.length, ev.currentTarget.value.length)}
                onKeyDown={(ev) => {
                  if (ev.key === "Tab" && !ev.shiftKey) {
                    ev.preventDefault();
                    setCompose(false);
                    focusInput();
                  } else if (ev.key === "Enter" && !ev.shiftKey && !ev.nativeEvent.isComposing) {
                    ev.preventDefault();
                    submitCompose();
                  }
                }}
                placeholder="Bugün nasıl yardımcı olabilirim?"
                className="min-h-14 w-full resize-none bg-transparent text-body-lg text-on-surface outline-none placeholder:text-on-surface-subtlest"
              />
              <div className="flex items-center justify-between">
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Dosya ya da fotoğraf ekle">
                  <PaperclipIcon />
                </Button>
                <Button type="submit" size="icon-sm" aria-label="Gönder" disabled={!query.trim()}>
                  <CornerDownLeftIcon />
                </Button>
              </div>
            </div>
            <footer className="flex h-10.5 items-center gap-5 border-t border-line ps-6 pe-4 text-caption text-on-surface-subtlest pointer-coarse:hidden">
              <Hint label="Gönder" keys={[<CornerDownLeftIcon key="e" className={ICON_KEY} />]} />
              <Hint label="Dosya ya da fotoğraf ekle" keys={["⌘", "U"]} />
              <span className="ml-auto">
                <Hint label="Ara" keys={["Tab"]} />
              </span>
            </footer>
          </form>
        ) : (
          <Command ref={rootRef} shouldFilter={false} loop value={selected} onValueChange={setSelected} label="Ara" className="rounded-none bg-transparent">
            <div className="flex items-center gap-2 px-6 pt-3 pb-1">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                {filters.map((f) => (
                  <Badge key={f.key} asChild tone="info" className="min-h-6 pr-1">
                    <button
                      type="button"
                      aria-label={`${f.label} filtresini kaldır`}
                      onClick={() => {
                        setFilters((list) => list.filter((x) => x.key !== f.key));
                        focusInput();
                      }}
                    >
                      {f.label}
                      <XIcon />
                    </button>
                  </Badge>
                ))}
                <input
                  ref={inputRef}
                  role="combobox"
                  aria-expanded
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-label="Ara"
                  value={query}
                  onChange={(ev) => setQuery(ev.target.value)}
                  onKeyDown={onInputKeyDown}
                  placeholder="Ara"
                  className="h-8 min-w-24 flex-1 bg-transparent text-body-lg text-on-surface outline-none placeholder:text-on-surface-subtlest"
                />
              </div>
              <Button variant="ghost" size="icon-sm" aria-label="Kapat" onClick={close}>
                <XIcon />
              </Button>
            </div>
            <div role="tablist" aria-label="Tür" className="flex flex-wrap gap-0.5 px-6 pb-2">
              {SEARCH_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  tabIndex={-1}
                  onClick={() => {
                    setTab(t.id);
                    focusInput();
                  }}
                  className={cn(
                    "h-7 rounded-md px-2.5 text-body-md text-on-surface transition-colors hover:bg-overlay-hover",
                    tab === t.id && "bg-overlay-pressed",
                    focusRing,
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <CommandList className="max-h-96 border-t border-line px-2.5 py-1.5 [&_[cmdk-group-heading]]:px-3.5 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-2">
              {empty ? (
                <div className="flex flex-col items-center gap-3 py-8 text-body-md text-on-surface-subtle">
                  Sonuç bulunamadı
                  {narrowed && stage.kind === "results" ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setTab("all");
                        setFilters([]);
                        focusInput();
                      }}
                    >
                      Tümünde ara
                    </Button>
                  ) : null}
                </div>
              ) : stage.kind === "filters" ? (
                <CommandGroup>
                  {defs.map((d) => {
                    const Icon = FILTER_ICON[d.key] ?? ListFilterIcon;
                    return (
                      <CommandItem key={d.key} value={`def-${d.key}`} onSelect={() => pickDef(d)} className={row}>
                        <Icon />
                        <span className="flex-1">
                          Filtrele: <Badge className="ml-0.5">{d.label}</Badge>
                        </span>
                        {selected === `def-${d.key}` ? (
                          <span aria-hidden className="flex size-6 items-center justify-center rounded-sm bg-inverse text-on-inverse">
                            <CornerDownLeftIcon className="size-icon-sm" />
                          </span>
                        ) : null}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              ) : stage.kind === "values" ? (
                <CommandGroup heading={stage.filter.label}>
                  {values.map((o) => (
                    <CommandItem
                      key={o.value}
                      value={`val-${o.value}`}
                      onSelect={() =>
                        addFilter({
                          key: stage.filter.key,
                          value: o.value,
                          label: o.label,
                        })
                      }
                      className={row}
                    >
                      <span className="flex-1">{o.label}</span>
                      {selected === `val-${o.value}` ? (
                        <span aria-hidden className="flex size-6 items-center justify-center rounded-sm bg-inverse text-on-inverse">
                          <CornerDownLeftIcon className="size-icon-sm" />
                        </span>
                      ) : null}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ) : (
                groups.map((g, i) => (
                  <CommandGroup
                    key={g.heading ?? i}
                    heading={g.heading}
                    className={cn(
                      "p-0",
                      gridOfArtifacts &&
                        "[&_[cmdk-group-items]]:grid [&_[cmdk-group-items]]:grid-cols-3 [&_[cmdk-group-items]]:gap-1 [&_[cmdk-group-items]]:py-1",
                    )}
                  >
                    {g.entries.map((e) => (gridOfArtifacts && e.type === "artifact" ? renderArtifact(e) : renderEntry(e)))}
                  </CommandGroup>
                ))
              )}
            </CommandList>
            <footer className="flex h-10.5 items-center gap-5 border-t border-line ps-6 pe-4 text-caption text-on-surface-subtlest pointer-coarse:hidden">
              <Hint label="Kapat" keys={["Esc"]} />
              {!query ? (
                <Hint label="Tür değiştir" keys={[<ArrowLeftIcon key="l" className={ICON_KEY} />, <ArrowRightIcon key="r" className={ICON_KEY} />]} />
              ) : null}
              <Hint label="Filtreler" keys={["/"]} />
              {selectedEntry && actionsOf(selectedEntry).length ? (
                <Hint label="İşlemler" keys={["⌥", <CornerDownLeftIcon key="e" className={ICON_KEY} />]} />
              ) : null}
              {onCompose ? (
                <span className="ml-auto">
                  <Hint label="Yaz" keys={["Tab"]} />
                </span>
              ) : null}
            </footer>
          </Command>
        )}
      </DialogContent>
    </Dialog>
  );
}
