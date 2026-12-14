import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  Checkbox,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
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
  focusRing,
  Icon,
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
  Text,
  ToggleGroup,
  ToggleGroupItem,
} from "@kit/ui-native";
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
} from "lucide-react-native";
import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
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

// The same pages as the web example (packages/examples/src/web/assistant/pages.tsx), from the native components.

function IconAction({ label, icon, pressed, className, ...props }: { label: string; icon: LucideIcon; pressed?: boolean } & React.ComponentProps<typeof Button>) {
  return (
    <Button variant="ghost" size="icon-sm" aria-label={label} aria-pressed={pressed} className={cn(pressed && "bg-overlay-pressed", className)} {...props}>
      <Icon as={icon} />
    </Button>
  );
}

function IconTile({ icon }: { icon: LucideIcon }) {
  return (
    <ItemMedia className="size-control-md items-center justify-center rounded-md border border-line">
      <Icon as={icon} />
    </ItemMedia>
  );
}

const menuItemRadio = "menuitemradio" as React.ComponentProps<typeof View>["role"];
const menuItemCheckbox = "menuitemcheckbox" as React.ComponentProps<typeof View>["role"];

/** The search icon of a list page; it opens into a box. × clears and closes it. */
function PageSearch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = React.useState(!!value);
  if (!open) return <IconAction label={label} icon={SearchIcon} onPress={() => setOpen(true)} />;
  const close = () => {
    onChange("");
    setOpen(false);
  };
  return (
    <InputGroup className="h-control-sm w-56">
      <InputGroupAddon>
        <Icon as={SearchIcon} />
      </InputGroupAddon>
      <InputGroupInput autoFocus aria-label={label} placeholder={`${label}…`} value={value} onChangeText={onChange} onKeyPress={(e) => e.nativeEvent.key === "Escape" && close()} />
      <InputGroupAddon>
        <Button variant="ghost" size="icon-xs" aria-label="Aramayı kapat" onPress={close}>
          <Icon as={XIcon} />
        </Button>
      </InputGroupAddon>
    </InputGroup>
  );
}

function RadioRow({ checked, onPress, children }: { checked: boolean; onPress: () => void; children: string }) {
  return (
    <DropdownMenuItem role={menuItemRadio} aria-checked={checked} onPress={onPress}>
      <Text className="flex-1">{children}</Text>
      {checked ? <Icon as={CheckIcon} className="text-on-surface-brand" /> : null}
    </DropdownMenuItem>
  );
}

/** A toggle item that keeps the menu open. */
function ToggleRow({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <DropdownMenuItem role={menuItemCheckbox} aria-checked={checked} closeOnPress={false} onPress={() => onChange(!checked)}>
      <View className="flex-1">
        <Text>{label}</Text>
        {description ? <Text className="text-caption text-on-surface-subtle">{description}</Text> : null}
      </View>
      {checked ? <Icon as={CheckIcon} className="text-on-surface-brand" /> : null}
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
        <Button variant="secondary" size="sm" onPress={onClear}>
          <Text>Filtreleri temizle</Text>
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
                <Icon as={ArrowDownUpIcon} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {PROJECT_SORTS.map((s) => (
                <RadioRow key={s.id} checked={sort === s.id} onPress={() => setSort(s.id)}>
                  {s.label}
                </RadioRow>
              ))}
              <DropdownMenuSeparator />
              <ToggleRow checked={grouped} onChange={setGrouped} label="Türe göre grupla" />
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm" className="ml-2" onPress={add}>
            <Text>Yeni proje</Text>
          </Button>
        </PageActions>
      </PageHeader>
      {projects.length === 0 ? (
        <Empty className="mt-16">
          <EmptyHeader>
            <EmptyMedia>
              <Icon as={FolderPlusIcon} />
            </EmptyMedia>
            <EmptyTitle>Bir proje mi başlatıyorsunuz?</EmptyTitle>
            <EmptyDescription>Büyük işleri projelere verin: dosyaları ve sohbetleri bir arada tutar, işi parçalara böler.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="secondary" size="sm" onPress={add}>
              <Text>Yeni proje</Text>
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
            <View className="flex-row flex-wrap gap-3">
              {g.projects.map((p) => (
                <Item key={p.id} variant="outline" onPress={onNewChat} className="min-w-64 flex-1 basis-64 flex-col items-start gap-6 rounded-xl p-4">
                  <Icon as={p.kind === "code" ? CodeIcon : FolderIcon} className="size-icon-lg text-on-surface-subtle" />
                  <ItemContent className="w-full">
                    <ItemTitle>{p.name}</ItemTitle>
                    <ItemDescription numberOfLines={2}>{p.description}</ItemDescription>
                    <Text className="mt-2 text-caption text-on-surface-subtle">Güncellendi: {p.updated}</Text>
                  </ItemContent>
                </Item>
              ))}
            </View>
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

function FilterSub({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <Text className="flex-1">{label}</Text>
        <Text className="text-caption text-on-surface-subtle">{value}</Text>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>{children}</DropdownMenuSubContent>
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
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <PageToolbar>
          <TabsList variant="line" aria-label="Çıktı listesi" className="-ml-3">
            <TabsTrigger value="all">
              <Text>Tümü</Text>
            </TabsTrigger>
            <TabsTrigger value="mine">
              <Text>Seninkiler</Text>
            </TabsTrigger>
            <TabsTrigger value="shared">
              <Text>Seninle paylaşılan</Text>
            </TabsTrigger>
          </TabsList>
          <PageActions>
            <PageSearch label="Çıktılarda ara" value={query} onChange={setQuery} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size={count ? "sm" : "icon-sm"} aria-label={count ? `Süz ve sırala, ${count} filtre` : "Süz ve sırala"}>
                  <Icon as={ListFilterIcon} />
                  {count ? <Text className="text-caption">{count}</Text> : null}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <FilterSub label="Sırala" value={ARTIFACT_SORTS.find((s) => s.id === filters.sort)!.label}>
                  {ARTIFACT_SORTS.map((s) => (
                    <RadioRow key={s.id} checked={filters.sort === s.id} onPress={() => set({ sort: s.id })}>
                      {s.label}
                    </RadioRow>
                  ))}
                </FilterSub>
                <DropdownMenuSeparator />
                <FilterSub label="Sahip" value={ARTIFACT_OWNERS.find((s) => s.id === filters.owner)!.label}>
                  {ARTIFACT_OWNERS.map((s) => (
                    <RadioRow key={s.id} checked={filters.owner === s.id} onPress={() => set({ owner: s.id })}>
                      {s.label}
                    </RadioRow>
                  ))}
                </FilterSub>
                <FilterSub label="Tür" value={typeLabel}>
                  {ARTIFACT_KINDS.map((k) => (
                    <ToggleRow
                      key={k.id}
                      label={k.label}
                      checked={filters.types.includes(k.id)}
                      onChange={(on) => set({ types: on ? [...filters.types, k.id] : filters.types.filter((t) => t !== k.id) })}
                    />
                  ))}
                </FilterSub>
                <FilterSub label="Açılma tarihi" value={ARTIFACT_DATES.find((s) => s.id === filters.date)!.label}>
                  {ARTIFACT_DATES.map((s) => (
                    <RadioRow key={s.id} checked={filters.date === s.id} onPress={() => set({ date: s.id })}>
                      {s.label}
                    </RadioRow>
                  ))}
                </FilterSub>
                <FilterSub label="Paylaşım" value={ARTIFACT_SHARING.find((s) => s.id === filters.sharing)!.label}>
                  {ARTIFACT_SHARING.map((s) => (
                    <RadioRow key={s.id} checked={filters.sharing === s.id} onPress={() => set({ sharing: s.id })}>
                      {s.label}
                    </RadioRow>
                  ))}
                </FilterSub>
                <DropdownMenuSeparator />
                <ToggleRow checked={filters.pinned} onChange={(pinned) => set({ pinned })} label="Sabitlenenler" />
                {count ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onPress={() => setFilters({ ...DEFAULT_ARTIFACT_FILTERS, sort: filters.sort })}>
                      <Text>Filtreleri temizle</Text>
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
            <IconAction
              label={view === "grid" ? "Liste görünümü" : "Izgara görünümü"}
              icon={view === "grid" ? ListIcon : LayoutGridIcon}
              onPress={() => setView((v) => (v === "grid" ? "list" : "grid"))}
            />
            <IconAction label="Yeni çıktı" icon={PlusIcon} />
          </PageActions>
        </PageToolbar>
        <PageSection>
          <PageSectionTitle variant="label">Yeni oluştur</PageSectionTitle>
          <View className="flex-row flex-wrap gap-2">
            {ARTIFACT_KINDS.map((k) => (
              <Button key={k.id} variant="outline" style={{ width: 120 }} className="h-auto flex-col gap-2 rounded-xl py-4">
                {k.beta ? (
                  <Badge className="absolute top-1.5 left-1.5">
                    <Text>Beta</Text>
                  </Badge>
                ) : null}
                <Icon as={KIND_ICON[k.id] ?? FileTextIcon} className="size-icon-xl" />
                <Text>{k.label}</Text>
              </Button>
            ))}
          </View>
        </PageSection>
        <TabsContent value={tab}>
          <PageSection aria-label="Çıktılar">
            {list.length && view === "grid" ? (
              <View className="flex-row flex-wrap gap-4">
                {list.map((a) => (
                  <ArtifactCard key={a.id} artifact={a} className="min-w-64 flex-1 basis-64" />
                ))}
              </View>
            ) : list.length ? (
              <View role="list" aria-label="Çıktı listesi" className="-mx-3">
                {list.map((a) => (
                  <View key={a.id} role="listitem" className="flex-row items-center">
                    <Item size="sm" className="flex-1 rounded-md px-3">
                      <ItemMedia className="size-control-sm items-center justify-center rounded-sm bg-surface-3">
                        <Icon as={KIND_ICON[a.kind] ?? FileTextIcon} className="size-icon-sm" />
                      </ItemMedia>
                      <ItemContent>
                        <ItemTitle>{a.title}</ItemTitle>
                      </ItemContent>
                      <Text className="text-caption text-on-surface-subtle">{openedLabel(a)}</Text>
                    </Item>
                    <IconAction label={`${a.title} için seçenekler`} icon={EllipsisIcon} />
                  </View>
                ))}
              </View>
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
    <View className="flex-row flex-wrap gap-x-6 gap-y-4">
      {TASK_TEMPLATES.filter((t) => tab !== "templates" || matchesQuery(`${t.title} ${t.description}`, query)).map((t) => (
        <Item key={t.id} size="sm" className="min-w-64 flex-1 basis-80 items-start" onPress={() => addTemplate(t)}>
          <IconTile icon={TASK_ICON[t.icon]} />
          <ItemContent>
            <ItemTitle>{t.title}</ItemTitle>
            <ItemDescription>{t.description}</ItemDescription>
            <View className="mt-1 flex-row items-center gap-1">
              <Icon as={ClockIcon} className="size-icon-sm text-on-surface-subtle" />
              <Text className="text-caption text-on-surface-subtle">{t.schedule}</Text>
            </View>
          </ItemContent>
        </Item>
      ))}
    </View>
  );
  return (
    <Page>
      <PageHeader>
        <PageTitle>Zamanlanmış görevler</PageTitle>
      </PageHeader>
      <Tabs value={tab} onValueChange={setTab}>
        <PageToolbar>
          <TabsList variant="line" aria-label="Görev listesi" className="-ml-3">
            <TabsTrigger value="mine">
              <Text>Seninkiler</Text>
            </TabsTrigger>
            <TabsTrigger value="templates">
              <Text>Şablonlar</Text>
            </TabsTrigger>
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
                  <RadioRow key={s.id} checked={filters.source === s.id} onPress={() => set({ source: s.id })}>
                    {s.label}
                  </RadioRow>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Durum</DropdownMenuLabel>
                {TASK_STATUSES.map((s) => (
                  <RadioRow key={s.id} checked={filters.status === s.id} onPress={() => set({ status: s.id })}>
                    {s.label}
                  </RadioRow>
                ))}
                <DropdownMenuSeparator />
                <ToggleRow
                  checked={filters.showByKit}
                  onChange={(showByKit) => set({ showByKit })}
                  label="Kit'in kurduğu görevleri göster"
                  description="Ekip sohbetinde, bir projede ya da kodda"
                />
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconAction label="Görevleri sırala" icon={ArrowDownUpIcon} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {TASK_SORTS.map((s) => (
                  <RadioRow key={s.id} checked={filters.sort === s.id} onPress={() => set({ sort: s.id })}>
                    {s.label}
                  </RadioRow>
                ))}
                <DropdownMenuSeparator />
                <ToggleRow checked={filters.includeCompleted} onChange={(includeCompleted) => set({ includeCompleted })} label="Tamamlananları dahil et" />
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="ml-2">
                  <Text>Yeni görev</Text>
                  <Icon as={ChevronDownIcon} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onPress={onNewChat}>
                  <Icon as={MessageCircleIcon} />
                  <Text>Kit ile oluştur</Text>
                </DropdownMenuItem>
                <DropdownMenuItem onPress={() => setManual(true)}>
                  <Icon as={SettingsIcon} />
                  <Text>Elle kur</Text>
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
                  <Icon as={TimerIcon} />
                </EmptyMedia>
                <EmptyDescription>Henüz zamanlanmış görev yok.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="secondary" size="sm" onPress={() => setManual(true)}>
                  <Text>Elle kur</Text>
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <PageSection aria-label="Görevlerin">
              {shown.map((t) => (
                <Item key={t.id} variant="outline" size="sm" className="rounded-lg">
                  <IconTile icon={TASK_ICON[t.icon]} />
                  <ItemContent>
                    <View className="flex-row items-center gap-2">
                      <ItemTitle>{t.title}</ItemTitle>
                      {t.status !== "active" ? (
                        <Badge tone="warning">
                          <Text>{TASK_STATUS_LABEL[t.status]}</Text>
                        </Badge>
                      ) : null}
                    </View>
                    <ItemDescription>{describeTask(t)}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label={`${t.title} için seçenekler`}>
                          <Icon as={EllipsisIcon} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onPress={() => setTasks((list) => list.map((x) => (x.id === t.id ? { ...x, status: x.status === "paused" ? "active" : "paused" } : x)))}>
                          <Text>{t.status === "paused" ? "Sürdür" : "Duraklat"}</Text>
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onPress={() => setTasks((list) => list.filter((x) => x.id !== t.id))}>
                          <Text>Kaldır</Text>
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
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <PageToolbar>
          {selecting ? (
            <View className="ml-auto flex-row flex-wrap items-center gap-2" role="toolbar" aria-label="Seçili sohbetler">
              <Text className="text-caption text-on-surface-subtle" aria-live="polite">
                {`${selected.size} seçildi`}
              </Text>
              <Button variant="secondary" size="sm" onPress={() => setSelected(new Set(rows.map((r) => r.title)))}>
                <Text>Tümünü seç</Text>
              </Button>
              <View className="flex-row items-center rounded-md bg-neutral-subtle">
                <IconAction
                  label="Sabitle"
                  icon={PinIcon}
                  onPress={() => {
                    setPinned((p) => new Set([...p, ...selected]));
                    stopSelecting();
                  }}
                />
                <IconAction label={tab === "archived" ? "Arşivden çıkar" : "Arşivle"} icon={tab === "archived" ? ArchiveRestoreIcon : ArchiveIcon} onPress={() => apply((r) => ({ ...r, archived: tab !== "archived" }))} />
                <IconAction label="Projeye taşı" icon={FolderInputIcon} onPress={stopSelecting} />
                <IconAction label="Sil" icon={Trash2Icon} onPress={() => apply(() => null)} />
              </View>
              <IconAction label="Seçimi kapat" icon={XIcon} onPress={stopSelecting} />
            </View>
          ) : (
            <>
              <TabsList variant="line" aria-label="Sohbet listesi" className="-ml-3">
                <TabsTrigger value="active">
                  <Text>Etkin</Text>
                </TabsTrigger>
                <TabsTrigger value="shared">
                  <Text>Paylaşılan</Text>
                </TabsTrigger>
                <TabsTrigger value="archived">
                  <Text>Arşiv</Text>
                </TabsTrigger>
              </TabsList>
              <PageActions>
                <PageSearch label="Sohbetlerde ara" value={query} onChange={setQuery} />
                <Button variant="secondary" size="sm" disabled={!rows.length} onPress={() => setSelecting(true)}>
                  <Text>Seç</Text>
                </Button>
                <Button size="sm" onPress={onNewChat}>
                  <Text>Yeni sohbet</Text>
                </Button>
              </PageActions>
            </>
          )}
        </PageToolbar>
        <TabsContent value={tab}>
          <View role="list" aria-label="Sohbetler" className="-mx-3 mt-7">
            {rows.map((r) => (
              <View key={r.title} role="listitem" className="flex-row items-center">
                {selecting ? (
                  <Item onPress={() => toggle(r.title)} style={{ minHeight: 52 }} className={selected.has(r.title) ? "flex-1 rounded-md bg-overlay-hover px-3" : "flex-1 rounded-md px-3"}>
                    <Checkbox checked={selected.has(r.title)} onCheckedChange={() => toggle(r.title)} aria-label={`Seç: ${r.title}`} />
                    <ItemContent>
                      <ItemTitle>{r.title}</ItemTitle>
                    </ItemContent>
                    <Text className="text-caption text-on-surface-subtle">{r.when}</Text>
                  </Item>
                ) : (
                  <>
                    <Item onPress={() => onOpenConversation(r.conversation)} style={{ minHeight: 52 }} className="flex-1 rounded-md px-3">
                      {pinned.has(r.title) ? <Icon as={PinIcon} aria-label="Sabitlendi" className="size-icon-sm text-on-surface-subtle" /> : null}
                      <ItemContent>
                        <ItemTitle>{r.title}</ItemTitle>
                      </ItemContent>
                      <Text className="text-caption text-on-surface-subtle">{r.when}</Text>
                    </Item>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label={`${r.title} için seçenekler`}>
                          <Icon as={EllipsisIcon} />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Text>Yeniden adlandır</Text>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Text>Projeye ekle</Text>
                        </DropdownMenuItem>
                        <DropdownMenuItem onPress={() => setRecents((list) => list.map((x) => (x === r ? { ...x, archived: !x.archived } : x)))}>
                          <Text>{r.archived ? "Arşivden çıkar" : "Arşivle"}</Text>
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onPress={() => setRecents((list) => list.filter((x) => x !== r))}>
                          <Text>Sil</Text>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}
              </View>
            ))}
          </View>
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
      <PageToolbar className="mt-6 flex-wrap">
        <InputGroup className="min-w-64 flex-1">
          <InputGroupAddon>
            <Icon as={SearchIcon} />
          </InputGroupAddon>
          <InputGroupInput aria-label="Eklentilerde ara" placeholder="Ara" value={query} onChangeText={setQuery} />
        </InputGroup>
        <PageActions>
          <ToggleGroup type="single" size="sm" value={kind} onValueChange={(v) => v && setKind(v as string)} aria-label="Eklenti türü">
            <ToggleGroupItem value="all">
              <Text>Tümü</Text>
            </ToggleGroupItem>
            <ToggleGroupItem value="connectors">
              <Text>Bağlayıcılar</Text>
            </ToggleGroupItem>
            <ToggleGroupItem value="skills">
              <Text>Beceriler</Text>
            </ToggleGroupItem>
          </ToggleGroup>
          <IconAction label="Süz" icon={ListFilterIcon} />
          <Button size="sm">
            <Text>Ekle</Text>
            <Icon as={ChevronDownIcon} />
          </Button>
        </PageActions>
      </PageToolbar>
      {!q && kind === "all" ? (
        <PageSection>
          <PageSectionHeader>
            <PageSectionTitle>Eklentilerin</PageSectionTitle>
            <Button variant="ghost" size="sm" className="ml-auto">
              <Text>Tümünü gör</Text>
              <Icon as={ArrowRightIcon} />
            </Button>
          </PageSectionHeader>
          <Text className="text-body-md text-on-surface-subtle">Kurulu: {mine.map((p) => p.name).join(", ") || "yok"}</Text>
        </PageSection>
      ) : null}
      <PageSection>
        <PageSectionHeader>
          <PageSectionTitle>{q || kind !== "all" ? `${list.length} sonuç` : "En çok kullanılan"}</PageSectionTitle>
        </PageSectionHeader>
        <View role="list" className="flex-row flex-wrap gap-x-12">
          {list.map((p) => {
            const added = installed.has(p.id);
            return (
              <View key={p.id} role="listitem" className="min-w-64 flex-1 basis-80 border-b border-line py-1">
                <Item size="sm" className="items-start px-0">
                  <IconTile icon={PLUGIN_ICON[p.icon]} />
                  <ItemContent>
                    <View className="flex-row items-center gap-1">
                      <ItemTitle>{p.name}</ItemTitle>
                      <Icon as={BadgeCheckIcon} aria-label="Doğrulanmış" className="size-icon-sm text-on-surface-subtle" />
                    </View>
                    <ItemDescription numberOfLines={1}>{p.description}</ItemDescription>
                    <Text className="text-caption text-on-surface-subtle">
                      {p.kind} · Yapan: {p.by}
                    </Text>
                  </ItemContent>
                  <ItemActions>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={added ? `${p.name} kurulu` : `${p.name} ekle`}
                      aria-pressed={added}
                      onPress={() =>
                        setInstalled((s) => {
                          const n = new Set(s);
                          if (added) n.delete(p.id);
                          else n.add(p.id);
                          return n;
                        })
                      }
                    >
                      <Icon as={added ? CheckIcon : PlusIcon} />
                    </Button>
                  </ItemActions>
                </Item>
              </View>
            );
          })}
        </View>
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
  return (
    <View aria-hidden className={cn("items-center justify-center rounded-lg", TONE_FILLS[item.tone], className)}>
      {/* An illustration, not a control icon: it scales with the tile. */}
      <Icon as={EXPLORE_ICONS[item.icon]} className={large ? "size-20" : "size-12"} strokeWidth={1} />
    </View>
  );
}

function ExploreAuthor({ author }: { author: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <Avatar size="sm" alt={author}>
        <AvatarFallback>
          <Text>{author.slice(1, 2).toLocaleUpperCase("tr-TR")}</Text>
        </AvatarFallback>
      </Avatar>
      <Text className="text-footnote text-on-surface-subtle">{author}</Text>
    </View>
  );
}

function ExploreCard({ item }: { item: ExploreItem }) {
  return (
    <View className="w-56 gap-2">
      <Pressable role="link" aria-label={item.title} className={cn("gap-3 rounded-xl", focusRing)}>
        {({ pressed }) => (
          <>
            <ExplorePreview item={item} className="h-40" />
            {pressed ? <View className="absolute inset-x-0 top-0 h-40 rounded-lg bg-overlay-pressed" /> : null}
            <View className="gap-1">
              <Text className="text-body-md font-medium text-on-surface">{item.title}</Text>
              <Text numberOfLines={2} className="text-footnote text-on-surface-subtle">
                {item.description}
              </Text>
            </View>
          </>
        )}
      </Pressable>
      <ExploreAuthor author={item.author} />
    </View>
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
  const label = (category ? EXPLORE_CATEGORIES.find((c) => c.id === category)!.title : EXPLORE_ANY).toLocaleLowerCase("tr-TR");
  return (
    <Page>
      <PageHeader>
        <PageTitle>Keşfet</PageTitle>
        <Text className="text-body-md text-on-surface-subtle">{today}</Text>
        <PageActions>
          <Button variant="outline" size="sm">
            <Text>Profil oluştur</Text>
          </Button>
        </PageActions>
      </PageHeader>

      <PageSection>
        <PageSectionTitle variant="label">Editörün seçimi</PageSectionTitle>
        <ExplorePreview item={current} large className="aspect-video" />
        <View className="flex-row items-center gap-3">
          <View className="min-w-0 flex-1 gap-1">
            <Text role="heading" aria-level={3} aria-live="polite" className="text-heading-sm text-on-surface">
              {current.title}
            </Text>
            <ExploreAuthor author={current.author} />
          </View>
          <Button variant="secondary" size="icon" aria-label="Önceki seçim" onPress={() => step(-1)}>
            <Icon as={ChevronLeftIcon} />
          </Button>
          <Button variant="secondary" size="icon" aria-label="Sonraki seçim" onPress={() => step(1)}>
            <Icon as={ChevronRightIcon} />
          </Button>
          <Button>
            <Text>Aç</Text>
          </Button>
        </View>
      </PageSection>

      <PageSection className="mt-10 rounded-xl bg-surface-2 p-5">
        <View className="flex-row flex-wrap items-center justify-center gap-x-1">
          <Text role="heading" aria-level={2} className="text-heading-md text-on-surface">
            Şunu arıyorum:
          </Text>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="px-1">
                <Text className="text-heading-md text-on-surface-brand">{label}</Text>
                <Icon as={ChevronDownIcon} className="text-on-surface-brand" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <RadioRow checked={!category} onPress={() => setCategory(null)}>
                {EXPLORE_ANY}
              </RadioRow>
              {EXPLORE_CATEGORIES.map((c) => (
                <RadioRow key={c.id} checked={category === c.id} onPress={() => setCategory(c.id)}>
                  {c.title}
                </RadioRow>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </View>
        <View role="group" aria-label="Kategoriler" className="gap-3">
          {EXPLORE_CATEGORIES.map((c) => (
            <Item
              key={c.id}
              variant="outline"
              role="button"
              aria-pressed={category === c.id}
              onPress={() => setCategory((v) => (v === c.id ? null : c.id))}
              className={cn("rounded-xl bg-surface-1", category === c.id && "border-line-selected")}
            >
              <ItemContent>
                <ItemTitle>{c.title}</ItemTitle>
                <ItemDescription>{c.description}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </View>
      </PageSection>

      {EXPLORE_COLLECTIONS.map((col) => {
        const items = shown(col.items);
        return items.length ? (
          <PageSection key={col.id} className="mt-10">
            <View className="gap-1">
              <Text className="text-caption text-on-surface-subtle">Koleksiyon</Text>
              <PageSectionTitle>{col.title}</PageSectionTitle>
              <Text className="text-body-md text-on-surface-subtle">{col.description}</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-6" contentContainerClassName="gap-4 px-6">
              {items.map((i) => (
                <ExploreCard key={i.id} item={i} />
              ))}
            </ScrollView>
          </PageSection>
        ) : null;
      })}

      {!category || featured.category === category ? (
        <PageSection className="mt-10">
          <Card className="overflow-hidden py-0">
            <ExplorePreview item={featured} large className="aspect-video rounded-none" />
            <View className="gap-3 p-5">
              <Text className="text-caption text-on-surface-subtle">Öne çıkan çıktı</Text>
              <Text role="heading" aria-level={2} className="text-heading-md text-on-surface">
                {featured.title}
              </Text>
              <Text className="text-body-md text-on-surface-subtle">{featured.description}</Text>
              <ExploreAuthor author={featured.author} />
              <View className="flex-row gap-2 pt-3">
                <Button>
                  <Text>Aç</Text>
                </Button>
                <Button variant="outline">
                  <Text>Kendin yap</Text>
                </Button>
              </View>
            </View>
          </Card>
        </PageSection>
      ) : null}
    </Page>
  );
}
