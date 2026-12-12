// The search palette (⌘K) of the assistant app: what it searches, its tabs, its "/" filters and the matching.
// No UI here: the web and the native palette both render what these functions return.
import { ARTIFACT_KINDS, ARTIFACTS, PAGE_TITLES, PROJECTS, RECENTS, TASK_TEMPLATES, type AssistantPage } from "./assistant-demo";

export type SearchTab = "all" | "artifacts" | "chats" | "code" | "projects" | "scheduled";

export const SEARCH_TABS: { id: SearchTab; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "artifacts", label: "Çıktılar" },
  { id: "chats", label: "Sohbetler" },
  { id: "code", label: "Kod" },
  { id: "projects", label: "Projeler" },
  { id: "scheduled", label: "Zamanlanmış" },
];

export type EntryType = "chat" | "artifact" | "project" | "scheduled" | "page" | "action" | "filter";
export type NewKind = "chat" | "doc" | "slides" | "design";

export interface SearchEntry {
  id: string;
  type: EntryType;
  title: string;
  /** Shown after the title, e.g. the kind of an artifact ("Belge"). */
  detail?: string;
  /** Shown at the right of a result ("Dün", "2 gün önce"). */
  when?: string;
  days?: number;
  shared?: boolean;
  archived?: boolean;
  /** chat: index into CONVERSATIONS. */
  conversation?: number;
  /** page: where it goes. */
  page?: AssistantPage;
  /** artifact: ARTIFACT_KINDS id. */
  kind?: string;
  /** action: what it creates. */
  creates?: NewKind;
  /** filter suggestion: the filter it adds. */
  filter?: SearchFilter;
}

export type FilterKey = "owner" | "date" | "type" | "archived" | "actions";

export interface SearchFilter {
  key: FilterKey;
  value: string;
  /** Text of the chip in the search box. */
  label: string;
}

export interface FilterDef {
  key: FilterKey;
  label: string;
  /** What is typed before ":" to pick a value ("tarih:"). */
  word: string;
  options: { value: string; label: string }[];
}

export const FILTERS: FilterDef[] = [
  {
    key: "owner",
    label: "Sahip",
    word: "sahip",
    options: [
      { value: "me", label: "Ben" },
      { value: "shared", label: "Benimle paylaşılan" },
    ],
  },
  {
    key: "date",
    label: "Tarih",
    word: "tarih",
    options: [
      { value: "0", label: "Bugün" },
      { value: "7", label: "Geçen hafta" },
      { value: "30", label: "Geçen ay" },
    ],
  },
  {
    key: "type",
    label: "Tür",
    word: "tür",
    options: [
      { value: "chat", label: "Sohbetler" },
      { value: "artifact", label: "Çıktılar" },
      { value: "project", label: "Projeler" },
      { value: "scheduled", label: "Zamanlanmış" },
    ],
  },
  {
    key: "archived",
    label: "Arşiv",
    word: "arşiv",
    options: [
      { value: "include", label: "Arşivdekiler dahil" },
      { value: "only", label: "Yalnız arşivdekiler" },
    ],
  },
  { key: "actions", label: "İşlemler", word: "işlemler", options: [] },
];

export const TYPE_LABEL: Record<EntryType, string> = {
  chat: "Sohbet",
  artifact: "Çıktı",
  project: "Proje",
  scheduled: "Zamanlanmış görev",
  page: "Sayfa",
  action: "İşlem",
  filter: "Filtre",
};

/** Lower case without accents, so "kis" finds "Kış". Keeps the length of Turkish text, so match offsets stay valid. */
export const fold = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");

const kindLabel = (id: string) => ARTIFACT_KINDS.find((k) => k.id === id)?.label ?? "Çıktı";
const PROJECT_DAYS = [2, 7, 21];
const ARTIFACT_DAYS = [5, 10, 14];

const CHATS: SearchEntry[] = RECENTS.map((r, i) => ({
  id: `chat-${i}`,
  type: "chat",
  title: r.title,
  when: r.when,
  days: r.days,
  shared: r.shared,
  archived: r.archived,
  conversation: r.conversation,
}));
const ARTIFACT_ENTRIES: SearchEntry[] = ARTIFACTS.map((a, i) => ({
  id: `artifact-${a.id}`,
  type: "artifact",
  title: a.title,
  detail: kindLabel(a.kind),
  when: a.date,
  days: ARTIFACT_DAYS[i],
  kind: a.kind,
}));
const PROJECT_ENTRIES: SearchEntry[] = PROJECTS.map((p, i) => ({
  id: `project-${p.id}`,
  type: "project",
  title: p.name,
  when: p.updated,
  days: PROJECT_DAYS[i],
}));
const SCHEDULED_ENTRIES: SearchEntry[] = TASK_TEMPLATES.map((t) => ({
  id: `scheduled-${t.id}`,
  type: "scheduled",
  title: t.title,
  when: t.schedule,
}));
const PAGE_ENTRIES: SearchEntry[] = (Object.keys(PAGE_TITLES) as (keyof typeof PAGE_TITLES)[]).map((p) => ({
  id: `page-${p}`,
  type: "page",
  title: PAGE_TITLES[p],
  page: p,
}));

export const NEW_ACTIONS: SearchEntry[] = [
  { id: "new-chat", type: "action", title: "Yeni sohbet", creates: "chat" },
  { id: "new-doc", type: "action", title: "Yeni belge", creates: "doc" },
  { id: "new-slides", type: "action", title: "Yeni sunum", creates: "slides" },
  {
    id: "new-design",
    type: "action",
    title: "Yeni tasarım",
    creates: "design",
  },
];

const TAB_TYPE: Partial<Record<SearchTab, EntryType>> = {
  artifacts: "artifact",
  chats: "chat",
  projects: "project",
  scheduled: "scheduled",
};

/** What the box is asking for: the "/" filter list, the values of one filter ("tarih:"), or results. */
export type SearchStage = { kind: "filters"; text: string } | { kind: "values"; filter: FilterDef; text: string } | { kind: "results" };

export function parseStage(query: string): SearchStage {
  if (query.startsWith("/")) return { kind: "filters", text: query.slice(1) };
  const m = /^([^\s:]+):(.*)$/u.exec(query);
  const filter = m && FILTERS.find((f) => f.options.length && fold(f.word) === fold(m[1]!));
  if (m && filter) return { kind: "values", filter, text: m[2]!.trimStart() };
  return { kind: "results" };
}

export const matches = (text: string, query: string) => !query.trim() || fold(text).includes(fold(query.trim()));

export function filterDefs(text: string): FilterDef[] {
  return FILTERS.filter((f) => matches(f.label, text) || matches(f.word, text));
}

export function filterValues(filter: FilterDef, text: string) {
  return filter.options.filter((o) => matches(o.label, text));
}

export interface SearchGroup {
  heading?: string;
  entries: SearchEntry[];
}

function allowed(e: SearchEntry, tab: SearchTab, filters: SearchFilter[]) {
  const tabType = TAB_TYPE[tab];
  if (tab === "code") return false;
  if (tabType && e.type !== tabType) return false;
  const archived = filters.find((f) => f.key === "archived")?.value;
  if (archived === "only" ? !e.archived : archived !== "include" && e.archived) return false;
  for (const f of filters) {
    if (f.key === "type" && e.type !== f.value) return false;
    if (f.key === "date" && (e.days === undefined || e.days > Number(f.value))) return false;
    if (f.key === "owner" && (f.value === "shared") !== !!e.shared) return false;
  }
  return true;
}

/** The lists under the box for a query, a tab and the chosen filters. */
export function search(query: string, tab: SearchTab, filters: SearchFilter[], removed: ReadonlySet<string> = new Set()): SearchGroup[] {
  const q = query.trim();
  const keep = (e: SearchEntry) => !removed.has(e.id);
  if (filters.some((f) => f.key === "actions")) {
    const actions = NEW_ACTIONS.filter((a) => matches(a.title, q));
    return actions.length ? [{ heading: "İşlemler", entries: actions }] : [];
  }
  const pool = [...CHATS, ...ARTIFACT_ENTRIES, ...PROJECT_ENTRIES, ...SCHEDULED_ENTRIES].filter(keep);
  if (!q && !filters.length) {
    if (tab === "all") {
      const chats = CHATS.filter((c) => keep(c) && !c.archived);
      const recents = [...chats.slice(0, 2), ...ARTIFACT_ENTRIES.filter(keep).slice(0, 1), ...chats.slice(2, 3)];
      return [
        { heading: "Son kullanılanlar", entries: recents },
        { heading: "İşlemler", entries: NEW_ACTIONS },
      ];
    }
    const list = pool.filter((e) => allowed(e, tab, filters));
    return list.length ? [{ entries: list }] : [];
  }
  const found = pool.filter((e) => allowed(e, tab, filters) && matches(e.title, q));
  const pages = q && tab === "all" && !filters.length ? PAGE_ENTRIES.filter((p) => matches(p.title, q)) : [];
  const actions = q && tab === "all" && !filters.length ? NEW_ACTIONS.filter((a) => matches(a.title, q)) : [];
  // Typing a type's name ("proje") also offers it as a filter.
  const typeFilter = FILTERS.find((f) => f.key === "type")!;
  const suggestions: SearchEntry[] =
    q && !filters.some((f) => f.key === "type")
      ? typeFilter.options
          .filter((o) => fold(o.label).startsWith(fold(q)))
          .map((o) => ({
            id: `filter-type-${o.value}`,
            type: "filter",
            title: `${typeFilter.label}: ${o.label}`,
            filter: { key: "type", value: o.value, label: o.label },
          }))
      : [];
  const entries = [...pages, ...found, ...actions, ...suggestions];
  return entries.length ? [{ entries }] : [];
}

/** Splits text around the first match of the query, for bold matched letters. */
export function highlight(text: string, query: string): { text: string; match: boolean }[] {
  const q = fold(query.trim());
  const at = q ? fold(text).indexOf(q) : -1;
  if (at < 0) return [{ text, match: false }];
  return [
    { text: text.slice(0, at), match: false },
    { text: text.slice(at, at + q.length), match: true },
    { text: text.slice(at + q.length), match: false },
  ].filter((p) => p.text);
}

export interface EntryAction {
  id: "open" | "new-tab" | "pin" | "unread" | "rename" | "delete";
  label: string;
}

/** The menu of a result (⌥↵ or its ⋯ button). Number keys 1–6 pick an item. */
export function entryActions(e: SearchEntry, pinned: boolean, unread: boolean): EntryAction[] {
  if (e.type === "chat")
    return [
      { id: "open", label: "Aç" },
      { id: "new-tab", label: "Yeni sekmede aç" },
      { id: "pin", label: pinned ? "Sabitlemeyi kaldır" : "Sabitle" },
      {
        id: "unread",
        label: unread ? "Okundu olarak işaretle" : "Okunmadı olarak işaretle",
      },
      { id: "rename", label: "Yeniden adlandır" },
      { id: "delete", label: "Sil" },
    ];
  if (e.type === "artifact" || e.type === "project")
    return [
      { id: "open", label: "Aç" },
      { id: "new-tab", label: "Yeni sekmede aç" },
      { id: "rename", label: "Yeniden adlandır" },
      { id: "delete", label: "Sil" },
    ];
  return [];
}

/** "Sohbet · Dün": the line under the title in a result's menu. */
export const entrySubtitle = (e: SearchEntry) => [e.detail ?? TYPE_LABEL[e.type], e.when].filter(Boolean).join(" · ");
