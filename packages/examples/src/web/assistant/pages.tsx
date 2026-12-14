import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  Checkbox,
  cn,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Page,
  PageActions,
  PageHeader,
  PageSection,
  PageSectionHeader,
  PageSectionTitle,
  PageTitle,
  PageToolbar,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
} from "@kit/ui";
import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  ArrowDownUpIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  BarChart3Icon,
  BinocularsIcon,
  BookOpenIcon,
  CameraIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  CodeIcon,
  DatabaseIcon,
  EllipsisIcon,
  FileTextIcon,
  FolderIcon,
  FolderInputIcon,
  FolderPlusIcon,
  Gamepad2Icon,
  GlobeIcon,
  InboxIcon,
  LayoutGridIcon,
  LeafIcon,
  LightbulbIcon,
  ListFilterIcon,
  ListIcon,
  ListTodoIcon,
  MailIcon,
  MapIcon,
  MessageCircleIcon,
  MessageSquareIcon,
  MusicIcon,
  NotebookIcon,
  PaletteIcon,
  PinIcon,
  PlusIcon,
  PresentationIcon,
  SearchIcon,
  SettingsIcon,
  ShapesIcon,
  SheetIcon,
  SparklesIcon,
  StickyNoteIcon,
  SunIcon,
  TableIcon,
  TimerIcon,
  WalletIcon,
  Trash2Icon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import * as React from "react";
import {
  ARTIFACT_KINDS,
  ARTIFACTS,
  EXPLORE_CATEGORIES,
  EXPLORE_COLLECTIONS,
  EXPLORE_FEATURED,
  EXPLORE_PICKS,
  exploreItem,
  PLUGINS,
  PROJECTS,
  RECENTS,
  TASK_TEMPLATES,
  type ExploreCategory,
  type ExploreItem,
  type ExploreTone,
  type Plugin, type Project, type Recent, type TaskTemplate } from "../../shared/assistant-demo";
import {
  ARTIFACT_DATES,
  ARTIFACT_OWNERS,
  ARTIFACT_SHARING,
  ARTIFACT_SORTS,
  artifactFilterCount,
  DEFAULT_ARTIFACT_FILTERS,
  DEFAULT_TASK_FILTERS,
  describeTask,
  listArtifacts,
  listProjects,
  listRecents,
  listTasks,
  matchesQuery,
  openedLabel,
  PROJECT_SORTS,
  TASK_SORTS,
  TASK_SOURCES,
  TASK_STATUS_LABEL,
  TASK_STATUSES,
  taskFromTemplate,
  type ArtifactFilters,
  type ProjectSort,
  type ScheduledTask,
  type TaskFilters,
} from "../../shared/list-demo";
import { ArtifactCard } from "./artifact-card";
import { ScheduledTaskDialog } from "./scheduled-task-dialog";

/** A 28px ghost icon button with a label for screen readers. */
function IconAction({ label, icon: Icon, pressed, className, ...props }: { label: string; icon: LucideIcon; pressed?: boolean } & React.ComponentProps<typeof Button>) {
  return (
    <Button variant="ghost" size="icon-sm" aria-label={label} aria-pressed={pressed} className={cn(pressed && "bg-overlay-pressed", className)} {...props}>
      <Icon />
    </Button>
  );
}

/** The rounded square an item's icon sits in. */
function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <ItemMedia className="size-control-md rounded-md border border-line text-on-surface [&_svg:not([class*='size-'])]:size-icon-md">
      <Icon />
    </ItemMedia>
  );
}

/** The search icon of a list page; it opens into a box ("Görevlerde ara…"). Escape or × clears and closes it. */
function PageSearch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = React.useState(!!value);
  if (!open) return <IconAction label={label} icon={SearchIcon} onClick={() => setOpen(true)} />;
  const close = () => {
    onChange("");
    setOpen(false);
  };
  return (
    <InputGroup className="h-control-sm w-60">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        autoFocus
        type="search"
        aria-label={label}
        placeholder={`${label}…`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
        }}
        onBlur={() => !value && setOpen(false)}
      />
      <InputGroupAddon>
        <Button variant="ghost" size="icon-xs" aria-label="Aramayı kapat" onMouseDown={(e) => e.preventDefault()} onClick={close}>
          <XIcon />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  );
}

/** A radio item with the check on the right, as in the reference app's filter and sort menus. */
function RadioRow({ checked, onSelect, children }: { checked: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <DropdownMenuItem role="menuitemradio" aria-checked={checked} onSelect={onSelect}>
      <span className="flex-1">{children}</span>
      {checked ? <CheckIcon className="text-on-surface-brand" /> : null}
    </DropdownMenuItem>
  );
}

/** A toggle item that keeps the menu open. */
function ToggleRow({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <DropdownMenuItem
      role="menuitemcheckbox"
      aria-checked={checked}
      onSelect={(e) => {
        e.preventDefault();
        onChange(!checked);
      }}
    >
      <span className="flex flex-1 flex-col">{children}</span>
      {checked ? <CheckIcon className="text-on-surface-brand" /> : null}
    </DropdownMenuItem>
  );
}

function NoMatches({ onClear }: { onClear: () => void }) {
  return (
    <Empty className="mt-8">
      <EmptyHeader>
        <EmptyTitle>Sonuç yok</EmptyTitle>
        <EmptyDescription>Aramanızı ya da filtreleri değiştirin.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="secondary" size="sm" onClick={onClear}>
          Filtreleri temizle
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export function ProjectsPage({ onNewChat }: { onNewChat: () => void }) {
  const [projects, setProjects] = React.useState<Project[]>(PROJECTS);
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<ProjectSort>("updated");
  const [grouped, setGrouped] = React.useState(false);
  const add = () =>
    setProjects((p) => [{ id: `p${Date.now()}`, name: "Adsız proje", description: "Açıklama ekleyin", updated: "Şimdi", days: 0, createdDays: 0, kind: "chat" }, ...p]);
  const groups = listProjects(projects, query, sort, grouped);
  return (
    <Page>
      <PageHeader>
        <PageTitle>Projeler</PageTitle>
        <PageActions>
          <PageSearch label="Projelerde ara" value={query} onChange={setQuery} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Projeleri sırala">
                <ArrowDownUpIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {PROJECT_SORTS.map((s) => (
                <RadioRow key={s.id} checked={sort === s.id} onSelect={() => setSort(s.id)}>
                  {s.label}
                </RadioRow>
              ))}
              <DropdownMenuSeparator />
              <ToggleRow checked={grouped} onChange={setGrouped}>
                Türe göre grupla
              </ToggleRow>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="ml-2" onClick={add}>
            Yeni proje
          </Button>
        </PageActions>
      </PageHeader>
      {projects.length === 0 ? (
        <Empty className="mt-16">
          <EmptyHeader>
            <EmptyMedia>
              <FolderPlusIcon />
            </EmptyMedia>
            <EmptyTitle>Bir proje mi başlatıyorsunuz?</EmptyTitle>
            <EmptyDescription>Büyük işleri projelere verin: dosyaları ve sohbetleri bir arada tutar, işi parçalara böler.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="secondary" size="sm" onClick={add}>
              Yeni proje
            </Button>
          </EmptyContent>
        </Empty>
      ) : groups.every((g) => !g.projects.length) ? (
        <NoMatches onClear={() => setQuery("")} />
      ) : (
        groups.map((g) => (
          <PageSection key={g.heading ?? "all"} aria-label={g.heading ?? "Projeler"}>
            {g.heading ? (
              <PageSectionTitle variant="label" className="mb-3">
                {g.heading}
              </PageSectionTitle>
            ) : null}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.projects.map((p) => (
                <Item key={p.id} variant="outline" asChild className="flex-col items-start gap-6 rounded-xl p-4">
                  <button type="button" onClick={onNewChat}>
                    {p.kind === "code" ? <CodeIcon className="size-icon-lg text-on-surface-subtle" /> : <FolderIcon className="size-icon-lg text-on-surface-subtle" />}
                    <ItemContent className="w-full">
                      <ItemTitle>{p.name}</ItemTitle>
                      <ItemDescription className="line-clamp-2">{p.description}</ItemDescription>
                      <span className="mt-2 text-caption text-on-surface-subtle">Güncellendi: {p.updated}</span>
                    </ItemContent>
                  </button>
                </Item>
              ))}
            </div>
          </PageSection>
        ))
      )}
    </Page>
  );
}

const KIND_ICON: Record<string, LucideIcon> = {
  doc: FileTextIcon,
  slides: PresentationIcon,
  sheet: SheetIcon,
  design: PaletteIcon,
  data: BarChart3Icon,
  board: ShapesIcon,
};

/** A filter with a sub-menu of choices; its current value shows on the right, as in the reference app. */
function FilterSub({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <span className="flex-1">{label}</span>
        <span className="text-caption text-on-surface-subtle">{value}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-48">{children}</DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

export function ArtifactsPage() {
  const [tab, setTab] = React.useState<"all" | "mine" | "shared">("all");
  const [query, setQuery] = React.useState("");
  const [filters, setFilters] = React.useState<ArtifactFilters>(DEFAULT_ARTIFACT_FILTERS);
  const [view, setView] = React.useState<"grid" | "list">("grid");
  const set = (patch: Partial<ArtifactFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const list = listArtifacts(ARTIFACTS, tab, query, filters);
  const count = artifactFilterCount(filters);
  const typeLabel = filters.types.length === 0 ? "Hepsi" : filters.types.length === 1 ? ARTIFACT_KINDS.find((k) => k.id === filters.types[0])!.label : `${filters.types.length} tür`;
  const narrowed = !!query.trim() || count > 0;
  return (
    <Page>
      <PageHeader>
        <PageTitle>Çıktılar</PageTitle>
      </PageHeader>
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="gap-0">
        <PageToolbar>
          <TabsList variant="line" aria-label="Çıktı listesi" className="-ml-3">
            <TabsTrigger value="all">Tümü</TabsTrigger>
            <TabsTrigger value="mine">Seninkiler</TabsTrigger>
            <TabsTrigger value="shared">Seninle paylaşılan</TabsTrigger>
          </TabsList>
          <PageActions>
            <PageSearch label="Çıktılarda ara" value={query} onChange={setQuery} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size={count ? "sm" : "icon-sm"} aria-label={count ? `Süz ve sırala, ${count} filtre` : "Süz ve sırala"}>
                  <ListFilterIcon />
                  {count ? <span className="text-caption">{count}</span> : null}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <FilterSub label="Sırala" value={ARTIFACT_SORTS.find((s) => s.id === filters.sort)!.label}>
                  {ARTIFACT_SORTS.map((s) => (
                    <RadioRow key={s.id} checked={filters.sort === s.id} onSelect={() => set({ sort: s.id })}>
                      {s.label}
                    </RadioRow>
                  ))}
                </FilterSub>
                <DropdownMenuSeparator />
                <FilterSub label="Sahip" value={ARTIFACT_OWNERS.find((s) => s.id === filters.owner)!.label}>
                  {ARTIFACT_OWNERS.map((s) => (
                    <RadioRow key={s.id} checked={filters.owner === s.id} onSelect={() => set({ owner: s.id })}>
                      {s.label}
                    </RadioRow>
                  ))}
                </FilterSub>
                <FilterSub label="Tür" value={typeLabel}>
                  {ARTIFACT_KINDS.map((k) => (
                    <DropdownMenuCheckboxItem
                      key={k.id}
                      checked={filters.types.includes(k.id)}
                      onSelect={(e) => e.preventDefault()}
                      onCheckedChange={(on) => set({ types: on ? [...filters.types, k.id] : filters.types.filter((t) => t !== k.id) })}
                    >
                      {k.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </FilterSub>
                <FilterSub label="Açılma tarihi" value={ARTIFACT_DATES.find((s) => s.id === filters.date)!.label}>
                  {ARTIFACT_DATES.map((s) => (
                    <RadioRow key={s.id} checked={filters.date === s.id} onSelect={() => set({ date: s.id })}>
                      {s.label}
                    </RadioRow>
                  ))}
                </FilterSub>
                <FilterSub label="Paylaşım" value={ARTIFACT_SHARING.find((s) => s.id === filters.sharing)!.label}>
                  {ARTIFACT_SHARING.map((s) => (
                    <RadioRow key={s.id} checked={filters.sharing === s.id} onSelect={() => set({ sharing: s.id })}>
                      {s.label}
                    </RadioRow>
                  ))}
                </FilterSub>
                <DropdownMenuSeparator />
                <ToggleRow checked={filters.pinned} onChange={(pinned) => set({ pinned })}>
                  Sabitlenenler
                </ToggleRow>
                {count ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => setFilters({ ...DEFAULT_ARTIFACT_FILTERS, sort: filters.sort })}>Filtreleri temizle</DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
            <IconAction
              label={view === "grid" ? "Liste görünümü" : "Izgara görünümü"}
              icon={view === "grid" ? ListIcon : LayoutGridIcon}
              onClick={() => setView((v) => (v === "grid" ? "list" : "grid"))}
            />
            <IconAction label="Yeni çıktı" icon={PlusIcon} />
          </PageActions>
        </PageToolbar>
        <PageSection aria-labelledby="artifact-kinds">
          <PageSectionTitle id="artifact-kinds" variant="label">
            Yeni oluştur
          </PageSectionTitle>
          <ul className="flex flex-wrap gap-2">
            {ARTIFACT_KINDS.map((k) => {
              const Icon = KIND_ICON[k.id] ?? FileTextIcon;
              return (
                <li key={k.id}>
                  <Button variant="outline" className="relative h-auto w-30 flex-col gap-2 rounded-xl py-4">
                    {k.beta ? <Badge className="absolute top-1.5 left-1.5">Beta</Badge> : null}
                    <Icon className="size-icon-xl" />
                    {k.label}
                  </Button>
                </li>
              );
            })}
          </ul>
        </PageSection>
        <TabsContent value={tab}>
          <PageSection aria-label="Çıktılar">
            {list.length && view === "grid" ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((a) => (
                  <ArtifactCard key={a.id} artifact={a} />
                ))}
              </div>
            ) : list.length ? (
              <ul className="-mx-3 flex flex-col" aria-label="Çıktı listesi">
                {list.map((a) => {
                  const Icon = KIND_ICON[a.kind] ?? FileTextIcon;
                  return (
                    <li key={a.id} className="relative">
                      <Item asChild size="sm" className="rounded-md px-3 pr-12">
                        <button type="button">
                          <ItemMedia className="size-control-sm rounded-sm bg-surface-3 [&_svg]:size-icon-sm">
                            <Icon />
                          </ItemMedia>
                          <ItemContent>
                            <ItemTitle className="font-normal">{a.title}</ItemTitle>
                          </ItemContent>
                          <span className="text-caption text-on-surface-subtle">{openedLabel(a)}</span>
                        </button>
                      </Item>
                      <Button variant="ghost" size="icon-sm" aria-label={`${a.title} için seçenekler`} className="absolute top-1/2 right-3 -translate-y-1/2">
                        <EllipsisIcon />
                      </Button>
                    </li>
                  );
                })}
              </ul>
            ) : narrowed ? (
              <NoMatches
                onClear={() => {
                  setQuery("");
                  setFilters(DEFAULT_ARTIFACT_FILTERS);
                }}
              />
            ) : (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>Henüz seninle paylaşılan çıktı yok</EmptyTitle>
                  <EmptyDescription>Biri bir belgeyi seninle paylaştığında burada görünür.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </PageSection>
        </TabsContent>
      </Tabs>
    </Page>
  );
}

const TASK_ICON: Record<TaskTemplate["icon"], LucideIcon> = {
  sun: SunIcon,
  inbox: InboxIcon,
  calendar: CalendarIcon,
  list: ListTodoIcon,
  lightbulb: LightbulbIcon,
  binoculars: BinocularsIcon,
};

/** Tasks Kit set up itself (in team chat and in code); hidden unless the filter shows them. */
const KIT_TASKS: ScheduledTask[] = [
  { ...taskFromTemplate(TASK_TEMPLATES[3]!), id: "kit-weekly", source: "team", byKit: true, status: "active", nextRunIn: 4 * 24 * 60 },
  { ...taskFromTemplate(TASK_TEMPLATES[5]!), id: "kit-monitor", source: "code", byKit: true, status: "paused", nextRunIn: 30 },
];

export function ScheduledPage({ onNewChat }: { onNewChat: () => void }) {
  const [tasks, setTasks] = React.useState<ScheduledTask[]>(KIT_TASKS);
  const [tab, setTab] = React.useState("mine");
  const [query, setQuery] = React.useState("");
  const [filters, setFilters] = React.useState<TaskFilters>(DEFAULT_TASK_FILTERS);
  const [manual, setManual] = React.useState(false);
  const set = (patch: Partial<TaskFilters>) => setFilters((f) => ({ ...f, ...patch }));
  const shown = listTasks(tasks, query, filters);
  const filtered = filters.source !== "all" || filters.status !== "all" || filters.showByKit;
  const addTemplate = (t: TaskTemplate) => setTasks((list) => (list.some((x) => x.id === `task-${t.id}`) ? list : [...list, taskFromTemplate(t)]));
  const templates = (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
      {TASK_TEMPLATES.filter((t) => tab !== "templates" || matchesQuery(`${t.title} ${t.description}`, query)).map((t) => {
        const Icon = TASK_ICON[t.icon];
        return (
          <Item key={t.id} asChild size="sm" className="items-start">
            <button type="button" onClick={() => addTemplate(t)}>
              <IconTile icon={Icon} />
              <ItemContent>
                <ItemTitle>{t.title}</ItemTitle>
                <ItemDescription>{t.description}</ItemDescription>
                <span className="mt-1 flex items-center gap-1 text-caption text-on-surface-subtle">
                  <ClockIcon className="size-icon-sm" />
                  {t.schedule}
                </span>
              </ItemContent>
            </button>
          </Item>
        );
      })}
    </div>
  );
  return (
    <Page>
      <PageHeader>
        <PageTitle>Zamanlanmış görevler</PageTitle>
      </PageHeader>
      <Tabs value={tab} onValueChange={setTab} className="gap-0">
        <PageToolbar>
          <TabsList variant="line" aria-label="Görev listesi" className="-ml-3">
            <TabsTrigger value="mine">Seninkiler</TabsTrigger>
            <TabsTrigger value="templates">Şablonlar</TabsTrigger>
          </TabsList>
          <PageActions>
            <PageSearch label="Görevlerde ara" value={query} onChange={setQuery} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconAction label="Görevleri süz" icon={ListFilterIcon} pressed={filtered} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Kaynak</DropdownMenuLabel>
                {TASK_SOURCES.map((s) => (
                  <RadioRow key={s.id} checked={filters.source === s.id} onSelect={() => set({ source: s.id })}>
                    {s.label}
                  </RadioRow>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Durum</DropdownMenuLabel>
                {TASK_STATUSES.map((s) => (
                  <RadioRow key={s.id} checked={filters.status === s.id} onSelect={() => set({ status: s.id })}>
                    {s.label}
                  </RadioRow>
                ))}
                <DropdownMenuSeparator />
                <ToggleRow checked={filters.showByKit} onChange={(showByKit) => set({ showByKit })}>
                  Kit'in kurduğu görevleri göster
                  <span className="text-caption text-on-surface-subtle">Ekip sohbetinde, bir projede ya da kodda</span>
                </ToggleRow>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconAction label="Görevleri sırala" icon={ArrowDownUpIcon} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {TASK_SORTS.map((s) => (
                  <RadioRow key={s.id} checked={filters.sort === s.id} onSelect={() => set({ sort: s.id })}>
                    {s.label}
                  </RadioRow>
                ))}
                <DropdownMenuSeparator />
                <ToggleRow checked={filters.includeCompleted} onChange={(includeCompleted) => set({ includeCompleted })}>
                  Tamamlananları dahil et
                </ToggleRow>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="ml-2">
                  Yeni görev
                  <ChevronDownIcon />
                </Button>
              </DropdownMenuTrigger>
              {/* Opening the dialog from the menu: the menu must not take focus back to its trigger, or the first keys go there. */}
              <DropdownMenuContent align="end" onCloseAutoFocus={(e) => manual && e.preventDefault()}>
                <DropdownMenuItem onSelect={onNewChat}>
                  <MessageCircleIcon />
                  Kit ile oluştur
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setManual(true)}>
                  <SettingsIcon />
                  Elle kur
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </PageActions>
        </PageToolbar>
        <TabsContent value="mine">
          {shown.length === 0 && (query.trim() || filtered) ? (
            <NoMatches
              onClear={() => {
                setQuery("");
                setFilters(DEFAULT_TASK_FILTERS);
              }}
            />
          ) : shown.length === 0 ? (
            <Empty className="mt-8">
              <EmptyHeader>
                <EmptyMedia>
                  <TimerIcon />
                </EmptyMedia>
                <EmptyDescription>Henüz zamanlanmış görev yok.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="secondary" size="sm" onClick={() => setManual(true)}>
                  Elle kur
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <PageSection aria-label="Görevlerin">
              {shown.map((t) => (
                <Item key={t.id} variant="outline" size="sm" className="rounded-lg">
                  <IconTile icon={TASK_ICON[t.icon]} />
                  <ItemContent>
                    <ItemTitle>
                      {t.title}
                      {t.status !== "active" ? <Badge tone="warning">{TASK_STATUS_LABEL[t.status]}</Badge> : null}
                    </ItemTitle>
                    <ItemDescription>{describeTask(t)}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label={`${t.title} için seçenekler`}>
                          <EllipsisIcon />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => setTasks((list) => list.map((x) => (x.id === t.id ? { ...x, status: x.status === "paused" ? "active" : "paused" } : x)))}>
                          {t.status === "paused" ? "Sürdür" : "Duraklat"}
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onSelect={() => setTasks((list) => list.filter((x) => x.id !== t.id))}>
                          Kaldır
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </ItemActions>
                </Item>
              ))}
            </PageSection>
          )}
          <Separator className="my-10" />
          {templates}
        </TabsContent>
        <TabsContent value="templates">
          <PageSection>{templates}</PageSection>
        </TabsContent>
      </Tabs>
      <ScheduledTaskDialog open={manual} onOpenChange={setManual} onCreate={(t) => setTasks((list) => [...list, t])} onSetUpWithKit={onNewChat} />
    </Page>
  );
}

export function RecentsPage({ onOpenConversation, onNewChat }: { onOpenConversation: (index: number) => void; onNewChat: () => void }) {
  const [tab, setTab] = React.useState<"active" | "shared" | "archived">("active");
  const [recents, setRecents] = React.useState(RECENTS);
  const [query, setQuery] = React.useState("");
  const [selecting, setSelecting] = React.useState(false);
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [pinned, setPinned] = React.useState<ReadonlySet<string>>(new Set());
  const rows = listRecents(recents, tab, query).sort((a, b) => Number(pinned.has(b.title)) - Number(pinned.has(a.title)));
  const stopSelecting = () => {
    setSelecting(false);
    setSelected(new Set());
  };
  const toggle = (title: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  const apply = (fn: (r: Recent) => Recent | null) => {
    setRecents((list) => list.flatMap((r) => (selected.has(r.title) ? (fn(r) ?? []) : [r])));
    stopSelecting();
  };
  return (
    <Page>
      <PageHeader>
        <PageTitle>Son sohbetler</PageTitle>
      </PageHeader>
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="gap-0">
        <PageToolbar>
          {selecting ? (
            <div className="ml-auto flex items-center gap-2" role="toolbar" aria-label="Seçili sohbetler">
              <span className="text-caption text-on-surface-subtle" aria-live="polite">
                {selected.size} seçildi
              </span>
              <Button variant="secondary" size="sm" onClick={() => setSelected(new Set(rows.map((r) => r.title)))}>
                Tümünü seç
              </Button>
              <div className="flex items-center rounded-md bg-neutral-subtle">
                <IconAction
                  label="Sabitle"
                  icon={PinIcon}
                  onClick={() => {
                    setPinned((p) => new Set([...p, ...selected]));
                    stopSelecting();
                  }}
                />
                <IconAction label={tab === "archived" ? "Arşivden çıkar" : "Arşivle"} icon={tab === "archived" ? ArchiveRestoreIcon : ArchiveIcon} onClick={() => apply((r) => ({ ...r, archived: tab !== "archived" }))} />
                <IconAction label="Projeye taşı" icon={FolderInputIcon} onClick={stopSelecting} />
                <IconAction label="Sil" icon={Trash2Icon} onClick={() => apply(() => null)} />
              </div>
              <IconAction label="Seçimi kapat" icon={XIcon} onClick={stopSelecting} />
            </div>
          ) : (
            <>
              <TabsList variant="line" aria-label="Sohbet listesi" className="-ml-3">
                <TabsTrigger value="active">Etkin</TabsTrigger>
                <TabsTrigger value="shared">Paylaşılan</TabsTrigger>
                <TabsTrigger value="archived">Arşiv</TabsTrigger>
              </TabsList>
              <PageActions>
                <PageSearch label="Sohbetlerde ara" value={query} onChange={setQuery} />
                <Button variant="secondary" size="sm" onClick={() => setSelecting(true)} disabled={!rows.length}>
                  Seç
                </Button>
                <Button size="sm" onClick={onNewChat}>
                  Yeni sohbet
                </Button>
              </PageActions>
            </>
          )}
        </PageToolbar>
        <TabsContent value={tab}>
          <ul className="-mx-3 mt-7 flex flex-col" aria-label="Sohbetler">
            {rows.map((r) => (
              <li key={r.title} className="group relative">
                {selecting ? (
                  <label className={cn("flex min-h-13 cursor-pointer items-center gap-3 rounded-md px-3 hover:bg-overlay-hover", selected.has(r.title) && "bg-overlay-hover")}>
                    <Checkbox checked={selected.has(r.title)} onCheckedChange={() => toggle(r.title)} aria-label={`Seç: ${r.title}`} />
                    <span className="flex-1 text-body-md">{r.title}</span>
                    <span className="text-caption text-on-surface-subtle">{r.when}</span>
                  </label>
                ) : (
                  <>
                    <Item asChild className="min-h-13 rounded-md px-3 pr-12">
                      <button type="button" onClick={() => onOpenConversation(r.conversation)}>
                        <ItemContent>
                          <ItemTitle className="font-normal">
                            {pinned.has(r.title) ? <PinIcon aria-label="Sabitlendi" className="size-icon-sm text-on-surface-subtle" /> : null}
                            {r.title}
                          </ItemTitle>
                        </ItemContent>
                        <span className="text-caption text-on-surface-subtle">{r.when}</span>
                      </button>
                    </Item>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label={`${r.title} için seçenekler`} className="absolute top-3 right-3">
                          <EllipsisIcon />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Yeniden adlandır</DropdownMenuItem>
                        <DropdownMenuItem>Projeye ekle</DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => setRecents((list) => list.map((x) => (x === r ? { ...x, archived: !x.archived } : x)))}>
                          {r.archived ? "Arşivden çıkar" : "Arşivle"}
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onSelect={() => setRecents((list) => list.filter((x) => x !== r))}>
                          Sil
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}
              </li>
            ))}
          </ul>
          {rows.length === 0 ? (
            query.trim() ? (
              <NoMatches onClear={() => setQuery("")} />
            ) : (
              <Empty>
                <EmptyHeader>
                  <EmptyDescription>Bu listede sohbet yok.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            )
          ) : null}
        </TabsContent>
      </Tabs>
    </Page>
  );
}

const PLUGIN_ICON: Record<Plugin["icon"], LucideIcon> = {
  calendar: CalendarIcon,
  mail: MailIcon,
  folder: FolderIcon,
  table: TableIcon,
  note: NotebookIcon,
  palette: PaletteIcon,
  chat: MessageSquareIcon,
  chart: BarChart3Icon,
  database: DatabaseIcon,
  code: CodeIcon,
};

export function PluginsPage() {
  const [query, setQuery] = React.useState("");
  const [kind, setKind] = React.useState("all");
  const [installed, setInstalled] = React.useState(() => new Set(PLUGINS.filter((p) => p.installed).map((p) => p.id)));
  const q = query.toLocaleLowerCase("tr-TR");
  const list = PLUGINS.filter(
    (p) =>
      (kind === "all" || (kind === "connectors" ? p.kind === "Bağlayıcı" : p.kind === "Beceri")) &&
      (!q || `${p.name} ${p.description}`.toLocaleLowerCase("tr-TR").includes(q)),
  );
  const mine = PLUGINS.filter((p) => installed.has(p.id));
  return (
    <Page>
      <PageHeader>
        <PageTitle>Eklentiler</PageTitle>
        <PageActions>
          <IconAction label="Diğer seçenekler" icon={EllipsisIcon} />
        </PageActions>
      </PageHeader>
      <PageToolbar className="mt-6">
        <InputGroup className="max-w-xl grow">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput aria-label="Eklentilerde ara" placeholder="Ara" value={query} onChange={(e) => setQuery(e.target.value)} />
        </InputGroup>
        <PageActions>
          <ToggleGroup type="single" size="sm" value={kind} onValueChange={(v) => v && setKind(v)} aria-label="Eklenti türü">
            <ToggleGroupItem value="all">Tümü</ToggleGroupItem>
            <ToggleGroupItem value="connectors">Bağlayıcılar</ToggleGroupItem>
            <ToggleGroupItem value="skills">Beceriler</ToggleGroupItem>
          </ToggleGroup>
          <IconAction label="Süz" icon={ListFilterIcon} />
          <Button size="sm">
            Ekle
            <ChevronDownIcon />
          </Button>
        </PageActions>
      </PageToolbar>
      {!q && kind === "all" ? (
        <PageSection aria-labelledby="my-plugins">
          <PageSectionHeader>
            <PageSectionTitle id="my-plugins">Eklentilerin</PageSectionTitle>
            <Button variant="ghost" size="sm" className="ml-auto">
              Tümünü gör
              <ArrowRightIcon />
            </Button>
          </PageSectionHeader>
          <p className="text-body-md text-on-surface-subtle">Kurulu: {mine.map((p) => p.name).join(", ") || "yok"}</p>
        </PageSection>
      ) : null}
      <PageSection aria-labelledby="popular-plugins">
        <PageSectionHeader>
          <PageSectionTitle id="popular-plugins">{q || kind !== "all" ? `${list.length} sonuç` : "En çok kullanılan"}</PageSectionTitle>
        </PageSectionHeader>
        <ul className="grid grid-cols-1 gap-x-12 md:grid-cols-2">
          {list.map((p) => {
            const added = installed.has(p.id);
            return (
              <li key={p.id} className="border-b border-line py-1">
                <Item size="sm" className="items-start px-0">
                  <IconTile icon={PLUGIN_ICON[p.icon]} />
                  <ItemContent>
                    <ItemTitle className="flex items-center gap-1">
                      {p.name}
                      <BadgeCheckIcon className="size-icon-sm text-on-surface-subtle" aria-label="Doğrulanmış" />
                    </ItemTitle>
                    <ItemDescription className="truncate">{p.description}</ItemDescription>
                    <span className="text-caption text-on-surface-subtle">
                      {p.kind} · Yapan: {p.by}
                    </span>
                  </ItemContent>
                  <ItemActions>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={added ? `${p.name} kurulu` : `${p.name} ekle`}
                      aria-pressed={added}
                      onClick={() =>
                        setInstalled((s) => {
                          const n = new Set(s);
                          if (added) n.delete(p.id);
                          else n.add(p.id);
                          return n;
                        })
                      }
                    >
                      {added ? <CheckIcon /> : <PlusIcon />}
                    </Button>
                  </ItemActions>
                </Item>
              </li>
            );
          })}
        </ul>
      </PageSection>
    </Page>
  );
}

const EXPLORE_ICONS: Record<ExploreItem["icon"], LucideIcon> = {
  calendar: CalendarIcon,
  chart: BarChart3Icon,
  palette: PaletteIcon,
  map: MapIcon,
  music: MusicIcon,
  book: BookOpenIcon,
  camera: CameraIcon,
  gamepad: Gamepad2Icon,
  leaf: LeafIcon,
  globe: GlobeIcon,
  sparkles: SparklesIcon,
  wallet: WalletIcon,
};

const TONE_FILLS: Record<ExploreTone, string> = {
  brand: "bg-brand-subtle",
  info: "bg-info-subtle",
  positive: "bg-positive-subtle",
  warning: "bg-warning-subtle",
  negative: "bg-negative-subtle",
  neutral: "bg-neutral-subtle",
};

/** The picture of a made thing: its tone's subtle fill with a large icon (the demo has no screenshots). */
function ExplorePreview({ item, large, className }: { item: ExploreItem; large?: boolean; className?: string }) {
  const Icon = EXPLORE_ICONS[item.icon];
  return (
    <div aria-hidden className={cn("flex items-center justify-center rounded-lg text-on-surface", TONE_FILLS[item.tone], className)}>
      {/* An illustration, not a control icon: it scales with the tile. */}
      <Icon className={large ? "size-20" : "size-12"} strokeWidth={1} />
    </div>
  );
}

function ExploreAuthor({ author }: { author: string }) {
  return (
    <span className="flex items-center gap-2 text-footnote text-on-surface-subtle">
      <Avatar size="sm">
        <AvatarFallback>{author.slice(1, 2).toLocaleUpperCase("tr-TR")}</AvatarFallback>
      </Avatar>
      {author}
    </span>
  );
}

function ExploreCard({ item }: { item: ExploreItem }) {
  return (
    <li className="w-64 shrink-0 snap-start">
      <a href={`#${item.id}`} className="group flex flex-col gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-line-focus">
        <ExplorePreview item={item} className="aspect-4/3 group-hover:bg-overlay-hover" />
        <span className="flex flex-col gap-1">
          <span className="text-body-md font-medium text-on-surface">{item.title}</span>
          <span className="line-clamp-2 text-footnote text-on-surface-subtle">{item.description}</span>
        </span>
      </a>
      <div className="mt-2">
        <ExploreAuthor author={item.author} />
      </div>
    </li>
  );
}

const EXPLORE_ANY = "Her şey";

export function ExplorePage() {
  const [pick, setPick] = React.useState(0);
  const [category, setCategory] = React.useState<ExploreCategory | null>(null);
  const current = exploreItem(EXPLORE_PICKS[pick]!);
  const featured = exploreItem(EXPLORE_FEATURED);
  const shown = (ids: string[]) => ids.map(exploreItem).filter((i) => !category || i.category === category);
  const today = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
  const step = (by: number) => setPick((p) => (p + by + EXPLORE_PICKS.length) % EXPLORE_PICKS.length);
  return (
    <Page>
      <PageHeader>
        <PageTitle>Keşfet</PageTitle>
        <span className="text-body-md text-on-surface-subtle">{today}</span>
        <PageActions>
          <Button variant="outline" size="sm">
            Profil oluştur
          </Button>
        </PageActions>
      </PageHeader>

      <PageSection aria-roledescription="carousel" aria-labelledby="explore-pick">
        <PageSectionTitle id="explore-pick" variant="label">
          Editörün seçimi
        </PageSectionTitle>
        <ExplorePreview item={current} large className="aspect-video sm:aspect-21/9" />
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 grow flex-col gap-1">
            <h3 className="text-heading-sm text-on-surface" aria-live="polite">
              {current.title}
            </h3>
            <ExploreAuthor author={current.author} />
          </div>
          <Button variant="secondary" size="icon" aria-label="Önceki seçim" onClick={() => step(-1)}>
            <ChevronLeftIcon />
          </Button>
          <Button variant="secondary" size="icon" aria-label="Sonraki seçim" onClick={() => step(1)}>
            <ChevronRightIcon />
          </Button>
          <Button>Aç</Button>
        </div>
      </PageSection>

      <PageSection className="mt-12 rounded-xl bg-surface-2 p-6" aria-labelledby="explore-mood">
        <h2 id="explore-mood" className="flex flex-wrap items-baseline justify-center gap-x-2 text-center text-heading-md text-on-surface">
          Şunu arıyorum:
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto px-1 text-heading-md text-on-surface-brand">
                {category ? EXPLORE_CATEGORIES.find((c) => c.id === category)!.title.toLocaleLowerCase("tr-TR") : EXPLORE_ANY.toLocaleLowerCase("tr-TR")}
                <ChevronDownIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center">
              <DropdownMenuRadioGroup value={category ?? "any"} onValueChange={(v) => setCategory(v === "any" ? null : (v as ExploreCategory))}>
                <DropdownMenuRadioItem value="any">{EXPLORE_ANY}</DropdownMenuRadioItem>
                {EXPLORE_CATEGORIES.map((c) => (
                  <DropdownMenuRadioItem key={c.id} value={c.id}>
                    {c.title}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </h2>
        <div role="group" aria-label="Kategoriler" className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {EXPLORE_CATEGORIES.map((c) => (
            <Item
              key={c.id}
              variant="outline"
              asChild
              className={cn("items-start rounded-xl bg-surface-1", category === c.id && "border-line-selected")}
            >
              <button type="button" aria-pressed={category === c.id} onClick={() => setCategory((v) => (v === c.id ? null : c.id))}>
                <ItemContent>
                  <ItemTitle>{c.title}</ItemTitle>
                  <ItemDescription>{c.description}</ItemDescription>
                </ItemContent>
              </button>
            </Item>
          ))}
        </div>
      </PageSection>

      {EXPLORE_COLLECTIONS.map((col) => {
        const items = shown(col.items);
        return items.length ? (
          <PageSection key={col.id} className="mt-12" aria-labelledby={`explore-${col.id}`}>
            <div className="flex flex-col gap-1">
              <span className="text-caption text-on-surface-subtle">Koleksiyon</span>
              <PageSectionTitle id={`explore-${col.id}`}>{col.title}</PageSectionTitle>
              <p className="text-body-md text-on-surface-subtle">{col.description}</p>
            </div>
            <ul className="-mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
              {items.map((i) => (
                <ExploreCard key={i.id} item={i} />
              ))}
            </ul>
          </PageSection>
        ) : null;
      })}

      {!category || featured.category === category ? (
        <PageSection className="mt-12" aria-labelledby="explore-featured">
          <Card className="overflow-hidden p-0 md:flex-row">
            <ExplorePreview item={featured} large className="aspect-video rounded-none md:aspect-auto md:w-1/2" />
            <div className="flex flex-col gap-3 p-6 md:w-1/2">
              <span className="text-caption text-on-surface-subtle">Öne çıkan çıktı</span>
              <h2 id="explore-featured" className="text-heading-md text-on-surface">
                {featured.title}
              </h2>
              <p className="text-body-md text-on-surface-subtle">{featured.description}</p>
              <ExploreAuthor author={featured.author} />
              <div className="mt-auto flex gap-2 pt-3">
                <Button>Aç</Button>
                <Button variant="outline">Kendin yap</Button>
              </div>
            </div>
          </Card>
        </PageSection>
      ) : null}
    </Page>
  );
}
