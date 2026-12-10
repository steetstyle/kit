import {
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
  ArrowDownUpIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  BarChart3Icon,
  BinocularsIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CodeIcon,
  DatabaseIcon,
  EllipsisIcon,
  FileTextIcon,
  FolderIcon,
  FolderPlusIcon,
  InboxIcon,
  LightbulbIcon,
  ListFilterIcon,
  ListIcon,
  ListTodoIcon,
  MailIcon,
  MessageCircleIcon,
  MessageSquareIcon,
  NotebookIcon,
  PaletteIcon,
  PlusIcon,
  PresentationIcon,
  SearchIcon,
  SettingsIcon,
  ShapesIcon,
  SheetIcon,
  StickyNoteIcon,
  SunIcon,
  TableIcon,
  TimerIcon,
  type LucideIcon,
} from "lucide-react";
import * as React from "react";
import { ARTIFACT_KINDS, ARTIFACTS, PLUGINS, PROJECTS, RECENTS, TASK_TEMPLATES, type Plugin, type TaskTemplate } from "../../shared/assistant-demo";
import { ArtifactCard } from "./artifact-card";

/** A 28px ghost icon button with a label for screen readers. */
function IconAction({ label, icon: Icon, onClick }: { label: string; icon: LucideIcon; onClick?: () => void }) {
  return (
    <Button variant="ghost" size="icon-sm" aria-label={label} onClick={onClick}>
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

export function ProjectsPage({ onNewChat }: { onNewChat: () => void }) {
  const [projects, setProjects] = React.useState(PROJECTS);
  const add = () =>
    setProjects((p) => [
      {
        id: `p${Date.now()}`,
        name: "Adsız proje",
        description: "Açıklama ekleyin",
        updated: "Şimdi",
      },
      ...p,
    ]);
  return (
    <Page>
      <PageHeader>
        <PageTitle>Projeler</PageTitle>
        <PageActions>
          <IconAction label="Projelerde ara" icon={SearchIcon} />
          <IconAction label="Projeleri sırala" icon={ArrowDownUpIcon} />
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
      ) : (
        <PageSection aria-label="Projeler">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Item key={p.id} variant="outline" asChild className="flex-col items-start gap-6 rounded-xl p-4">
                <button type="button" onClick={onNewChat}>
                  <FolderIcon className="size-icon-lg text-on-surface-subtle" />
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

export function ArtifactsPage() {
  const [tab, setTab] = React.useState("all");
  const list = tab === "shared" ? [] : ARTIFACTS;
  return (
    <Page>
      <PageHeader>
        <PageTitle>Çıktılar</PageTitle>
      </PageHeader>
      <Tabs value={tab} onValueChange={setTab} className="gap-0">
        <PageToolbar>
          <TabsList variant="line" aria-label="Çıktı listesi" className="-ml-3">
            <TabsTrigger value="all">Tümü</TabsTrigger>
            <TabsTrigger value="mine">Seninkiler</TabsTrigger>
            <TabsTrigger value="shared">Seninle paylaşılan</TabsTrigger>
          </TabsList>
          <PageActions>
            <IconAction label="Çıktılarda ara" icon={SearchIcon} />
            <IconAction label="Süz ve sırala" icon={ListFilterIcon} />
            <IconAction label="Liste görünümü" icon={ListIcon} />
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
            {list.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((a) => (
                  <ArtifactCard key={a.id} artifact={a} />
                ))}
              </div>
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

export function ScheduledPage({ onNewChat }: { onNewChat: () => void }) {
  const [tasks, setTasks] = React.useState<TaskTemplate[]>([]);
  const [tab, setTab] = React.useState("mine");
  const templates = (
    <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
      {TASK_TEMPLATES.map((t) => {
        const Icon = TASK_ICON[t.icon];
        return (
          <Item key={t.id} asChild size="sm" className="items-start">
            <button type="button" onClick={() => setTasks((list) => (list.some((x) => x.id === t.id) ? list : [...list, t]))}>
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
            <IconAction label="Görevlerde ara" icon={SearchIcon} />
            <IconAction label="Görevleri süz" icon={ListFilterIcon} />
            <IconAction label="Görevleri sırala" icon={ArrowDownUpIcon} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className="ml-2">
                  Yeni görev
                  <ChevronDownIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={onNewChat}>
                  <MessageCircleIcon />
                  Sohbetle oluştur
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setTab("templates")}>
                  <SettingsIcon />
                  Elle kur
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </PageActions>
        </PageToolbar>
        <TabsContent value="mine">
          {tasks.length === 0 ? (
            <Empty className="mt-8">
              <EmptyHeader>
                <EmptyMedia>
                  <TimerIcon />
                </EmptyMedia>
                <EmptyDescription>Henüz zamanlanmış görev yok.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="secondary" size="sm" onClick={() => setTab("templates")}>
                  Elle kur
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <PageSection aria-label="Görevlerin">
              {tasks.map((t) => (
                <Item key={t.id} variant="outline" size="sm" className="rounded-lg">
                  <IconTile icon={TASK_ICON[t.icon]} />
                  <ItemContent>
                    <ItemTitle>{t.title}</ItemTitle>
                    <ItemDescription>{t.schedule}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Button variant="ghost" size="sm" onClick={() => setTasks((list) => list.filter((x) => x.id !== t.id))}>
                      Kaldır
                    </Button>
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
    </Page>
  );
}

export function RecentsPage({ onOpenConversation, onNewChat }: { onOpenConversation: (index: number) => void; onNewChat: () => void }) {
  const [tab, setTab] = React.useState("active");
  const rows = RECENTS.filter((r) => (tab === "archived" ? r.archived : tab === "shared" ? r.shared : !r.archived));
  return (
    <Page>
      <PageHeader>
        <PageTitle>Son sohbetler</PageTitle>
      </PageHeader>
      <Tabs value={tab} onValueChange={setTab} className="gap-0">
        <PageToolbar>
          <TabsList variant="line" aria-label="Sohbet listesi" className="-ml-3">
            <TabsTrigger value="active">Etkin</TabsTrigger>
            <TabsTrigger value="shared">Paylaşılan</TabsTrigger>
            <TabsTrigger value="archived">Arşiv</TabsTrigger>
          </TabsList>
          <PageActions>
            <IconAction label="Sohbetlerde ara" icon={SearchIcon} />
            <Button variant="secondary" size="sm">
              Seç
            </Button>
            <Button size="sm" onClick={onNewChat}>
              Yeni sohbet
            </Button>
          </PageActions>
        </PageToolbar>
        <TabsContent value={tab}>
          <ul className="-mx-3 mt-7 flex flex-col" aria-label="Sohbetler">
            {rows.map((r) => (
              <li key={r.title} className="group relative">
                <Item asChild className="min-h-13 rounded-md px-3 pr-12">
                  <button type="button" onClick={() => onOpenConversation(r.conversation)}>
                    <ItemContent>
                      <ItemTitle className="font-normal">{r.title}</ItemTitle>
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
                    <DropdownMenuItem>Arşivle</DropdownMenuItem>
                    <DropdownMenuItem variant="destructive">Sil</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
          {rows.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyDescription>Bu listede sohbet yok.</EmptyDescription>
              </EmptyHeader>
            </Empty>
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

export function ExplorePage() {
  return (
    <Page>
      <PageHeader>
        <PageTitle>Keşfet</PageTitle>
        <Badge>Beta</Badge>
      </PageHeader>
      <Empty className="mt-16">
        <EmptyHeader>
          <EmptyMedia>
            <StickyNoteIcon />
          </EmptyMedia>
          <EmptyTitle>Yakında</EmptyTitle>
          <EmptyDescription>Bu sayfa 4. aşamada gelecek.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Page>
  );
}
