// Search, filters and sorting of the assistant app's list pages (Projeler, Çıktılar, Zamanlanmış, Son sohbetler), and the
// scheduled task that "Elle kur" creates. No UI here: the web and the native pages render what these functions return.
import type { Artifact, Project, Recent, TaskTemplate } from "./assistant-demo";
import { fold } from "./search-demo";

export const matchesQuery = (text: string, query: string) => !query.trim() || fold(text).includes(fold(query.trim()));

// ── Projeler ─────────────────────────────────────────────────────────────────────────────────────────────

export type ProjectSort = "updated" | "created" | "name";
export const PROJECT_SORTS: { id: ProjectSort; label: string }[] = [
  { id: "updated", label: "Son güncellenen" },
  { id: "created", label: "Oluşturulma tarihi" },
  { id: "name", label: "Alfabetik" },
];
export const PROJECT_KIND_LABEL: Record<Project["kind"], string> = { chat: "Sohbet projeleri", code: "Kod projeleri" };

export function listProjects(projects: Project[], query: string, sort: ProjectSort, grouped: boolean): { heading?: string; projects: Project[] }[] {
  const list = projects
    .filter((p) => matchesQuery(`${p.name} ${p.description}`, query))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name, "tr") : sort === "created" ? a.createdDays - b.createdDays : a.days - b.days));
  if (!grouped) return [{ projects: list }];
  return (Object.keys(PROJECT_KIND_LABEL) as Project["kind"][])
    .map((kind) => ({ heading: PROJECT_KIND_LABEL[kind], projects: list.filter((p) => p.kind === kind) }))
    .filter((g) => g.projects.length);
}

// ── Çıktılar ─────────────────────────────────────────────────────────────────────────────────────────────

export type ArtifactSort = "opened" | "edited";
export type ArtifactOwner = "anyone" | "me" | "others";
export type ArtifactDate = "any" | "today" | "yesterday" | "week" | "month";
export type ArtifactSharing = "any" | "private" | "shared";

export interface ArtifactFilters {
  sort: ArtifactSort;
  owner: ArtifactOwner;
  /** ARTIFACT_KINDS ids; empty means every type. */
  types: string[];
  date: ArtifactDate;
  sharing: ArtifactSharing;
  pinned: boolean;
}

export const DEFAULT_ARTIFACT_FILTERS: ArtifactFilters = { sort: "opened", owner: "anyone", types: [], date: "any", sharing: "any", pinned: false };

export const ARTIFACT_SORTS: { id: ArtifactSort; label: string }[] = [
  { id: "opened", label: "Son açılan" },
  { id: "edited", label: "Son düzenlenen" },
];
export const ARTIFACT_OWNERS: { id: ArtifactOwner; label: string }[] = [
  { id: "anyone", label: "Herkes" },
  { id: "me", label: "Sen" },
  { id: "others", label: "Başkaları" },
];
export const ARTIFACT_DATES: { id: ArtifactDate; label: string; days: [number, number] }[] = [
  { id: "any", label: "Her zaman", days: [0, Infinity] },
  { id: "today", label: "Bugün", days: [0, 0] },
  { id: "yesterday", label: "Dün", days: [1, 1] },
  { id: "week", label: "Son 7 gün", days: [0, 7] },
  { id: "month", label: "Son 30 gün", days: [0, 30] },
];
export const ARTIFACT_SHARING: { id: ArtifactSharing; label: string }[] = [
  { id: "any", label: "Hepsi" },
  { id: "private", label: "Yalnız sen" },
  { id: "shared", label: "Paylaşılan" },
];

/** "Tümü" / "Seninkiler" / "Seninle paylaşılan" tab, search box and the filter menu together. */
export function listArtifacts(artifacts: Artifact[], tab: "all" | "mine" | "shared", query: string, f: ArtifactFilters): Artifact[] {
  const [from, to] = ARTIFACT_DATES.find((d) => d.id === f.date)!.days;
  return artifacts
    .filter((a) => (tab === "mine" ? !a.byOthers : tab === "shared" ? a.byOthers : true))
    .filter((a) => matchesQuery(a.title, query))
    .filter((a) => (f.owner === "me" ? !a.byOthers : f.owner === "others" ? a.byOthers : true))
    .filter((a) => !f.types.length || f.types.includes(a.kind))
    .filter((a) => a.openedDays >= from && a.openedDays <= to)
    .filter((a) => (f.sharing === "shared" ? a.shared : f.sharing === "private" ? !a.shared : true))
    .filter((a) => !f.pinned || a.pinned)
    .sort((a, b) => (f.sort === "edited" ? a.editedDays - b.editedDays : a.openedDays - b.openedDays));
}

/** How many filters differ from the default (the sort does not count); shown on the filter button. */
export const artifactFilterCount = (f: ArtifactFilters) =>
  [f.owner !== "anyone", f.types.length > 0, f.date !== "any", f.sharing !== "any", f.pinned].filter(Boolean).length;

/** "Açıldı: bugün", "Açıldı: 2 Ara": the date in list view. */
export const openedLabel = (a: Artifact) => `Açıldı: ${a.openedDays === 0 ? "bugün" : a.openedDays === 1 ? "dün" : a.date}`;

// ── Son sohbetler ────────────────────────────────────────────────────────────────────────────────────────

export const listRecents = (recents: Recent[], tab: "active" | "shared" | "archived", query: string) =>
  recents.filter((r) => (tab === "archived" ? r.archived : tab === "shared" ? r.shared && !r.archived : !r.archived)).filter((r) => matchesQuery(r.title, query));

// ── Zamanlanmış görevler ─────────────────────────────────────────────────────────────────────────────────

export type Frequency = "hourly" | "daily" | "weekdays" | "weekly" | "monthly";
export type TriggerKind = "schedule" | "repo" | "api";
export type TaskStatus = "active" | "paused" | "auto-off" | "on-hold";
export type TaskSource = "chat" | "code" | "team" | "kit";

export const FREQUENCIES: { id: Frequency; label: string }[] = [
  { id: "hourly", label: "Saatlik" },
  { id: "daily", label: "Günlük" },
  { id: "weekdays", label: "Hafta içi" },
  { id: "weekly", label: "Haftalık" },
  { id: "monthly", label: "Aylık" },
];
export const WEEKDAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
export const MINUTES = ["00", "15", "30", "45"];

export const TRIGGERS: { id: TriggerKind; label: string; description: string }[] = [
  { id: "schedule", label: "Zamanlama", description: "Belirli aralıklarla çalışır" },
  { id: "repo", label: "Depo olayı", description: "Bir depo webhook olayı geldiğinde çalışır" },
  { id: "api", label: "API", description: "Kendi kodunuz çağırdığında çalışır" },
];
export const REPO_EVENTS = ["Çekme isteği açıldı", "Dala gönderildi", "Sürüm yayımlandı"];
export const REPOSITORIES = ["Yok", "kit/web-sitesi", "kit/mobil-uygulama"];

export const TASK_STATUSES: { id: TaskStatus | "all"; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "active", label: "Etkin" },
  { id: "paused", label: "Duraklatıldı" },
  { id: "auto-off", label: "Otomatik kapatıldı" },
  { id: "on-hold", label: "Beklemede" },
];
export const TASK_SOURCES: { id: TaskSource | "all"; label: string }[] = [
  { id: "all", label: "Tümü" },
  { id: "chat", label: "Sohbet" },
  { id: "code", label: "Kod" },
  { id: "team", label: "Ekip sohbeti" },
  { id: "kit", label: "Kit" },
];
export type TaskSort = "next" | "name";
export const TASK_SORTS: { id: TaskSort; label: string }[] = [
  { id: "next", label: "Sonraki çalışma" },
  { id: "name", label: "Ad" },
];

export interface Trigger {
  id: string;
  kind: TriggerKind;
  frequency: Frequency;
  /** Index into WEEKDAYS (weekly) or day of the month (monthly). */
  day: number;
  /** "HH:MM"; hourly uses only the minutes. */
  time: string;
  repoEvent: string;
}

export interface ScheduledTask {
  id: string;
  title: string;
  instructions: string;
  icon: TaskTemplate["icon"];
  triggers: Trigger[];
  permission: "manual" | "auto";
  model: string;
  repository: string;
  connectors: string[];
  notify: boolean;
  status: TaskStatus;
  source: TaskSource;
  /** Set up by Kit itself (in team chat, a project or code), hidden unless the filter shows them. */
  byKit?: boolean;
  completed?: boolean;
  /** Minutes until the next run, for sorting. */
  nextRunIn: number;
}

export const newTrigger = (kind: TriggerKind = "schedule"): Trigger => ({
  id: `t${Math.random().toString(36).slice(2, 8)}`,
  kind,
  frequency: "daily",
  day: 0,
  time: "09:00",
  repoEvent: REPO_EVENTS[0]!,
});

/** "Hafta içi 08:00", "Her pazartesi 09:20", "Her ayın 1'i 09:00", "Her saat :15", "Depo: Çekme isteği açıldı". */
export function describeTrigger(t: Trigger): string {
  if (t.kind === "api") return "API çağrısıyla";
  if (t.kind === "repo") return `Depo: ${t.repoEvent}`;
  if (t.frequency === "hourly") return `Her saat :${t.time.slice(3)}`;
  if (t.frequency === "daily") return `Her gün ${t.time}`;
  if (t.frequency === "weekdays") return `Hafta içi ${t.time}`;
  if (t.frequency === "weekly") return `Her ${WEEKDAYS[t.day]!.toLocaleLowerCase("tr")} ${t.time}`;
  return `Her ayın ${t.day + 1}. günü ${t.time}`;
}
export const describeTask = (task: ScheduledTask) => task.triggers.map(describeTrigger).join(" · ");

/** A template becomes a task: "Hafta içi 08:00" → weekdays at 08:00, "Her cuma 16:00" → weekly on Friday. */
export function taskFromTemplate(t: TaskTemplate): ScheduledTask {
  const time = /\d\d:\d\d/.exec(t.schedule)?.[0] ?? "09:00";
  const dayName = WEEKDAYS.findIndex((d) => fold(t.schedule).includes(fold(d)));
  const frequency: Frequency = t.schedule.startsWith("Hafta içi") ? "weekdays" : dayName >= 0 ? "weekly" : "daily";
  return {
    id: `task-${t.id}`,
    title: t.title,
    instructions: t.description,
    icon: t.icon,
    triggers: [{ ...newTrigger(), id: `${t.id}-trigger`, frequency, day: Math.max(dayName, 0), time }],
    permission: "auto",
    model: "Varsayılan model",
    repository: "Yok",
    connectors: [],
    notify: true,
    status: "active",
    source: "chat",
    nextRunIn: Number(time.slice(0, 2)) * 60 + Number(time.slice(3)),
  };
}

export interface TaskFilters {
  source: TaskSource | "all";
  status: TaskStatus | "all";
  showByKit: boolean;
  sort: TaskSort;
  includeCompleted: boolean;
}
export const DEFAULT_TASK_FILTERS: TaskFilters = { source: "all", status: "all", showByKit: false, sort: "next", includeCompleted: false };

export function listTasks(tasks: ScheduledTask[], query: string, f: TaskFilters): ScheduledTask[] {
  return tasks
    .filter((t) => matchesQuery(`${t.title} ${t.instructions}`, query))
    .filter((t) => f.source === "all" || t.source === f.source)
    .filter((t) => f.status === "all" || t.status === f.status)
    .filter((t) => f.showByKit || !t.byKit)
    .filter((t) => f.includeCompleted || !t.completed)
    .sort((a, b) => (f.sort === "name" ? a.title.localeCompare(b.title, "tr") : a.nextRunIn - b.nextRunIn));
}

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = { active: "Etkin", paused: "Duraklatıldı", "auto-off": "Otomatik kapatıldı", "on-hold": "Beklemede" };

/** What the permission choice means, under the model row of the form. */
export const PERMISSION_NOTE: Record<ScheduledTask["permission"], string> = {
  auto: "Bu görevde Kit, bağlayıcıları onay beklemeden kullanır; her zaman onay isteyen bir araç görevi durdurabilir ya da kullanılamaz olabilir.",
  manual: "Bu görevde Kit, her araç ve bağlayıcı işleminden önce onayınızı bekler; siz yanıt verene kadar görev duraklar.",
};
