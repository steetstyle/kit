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
} from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import { ARTIFACT_KINDS, ARTIFACTS, PLUGINS, PROJECTS, RECENTS, TASK_TEMPLATES, type Plugin, type TaskTemplate } from "../../shared/assistant-demo";
import { ArtifactCard } from "./artifact-card";

// The same pages as the web example (packages/examples/src/web/assistant/pages.tsx), from the native components.

function IconAction({ label, icon, onPress }: { label: string; icon: LucideIcon; onPress?: () => void }) {
  return (
    <Button variant="ghost" size="icon-sm" aria-label={label} onPress={onPress}>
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
      ) : (
        <PageSection aria-label="Projeler">
          <View className="flex-row flex-wrap gap-3">
            {projects.map((p) => (
              <Item key={p.id} variant="outline" onPress={onNewChat} className="min-w-64 flex-1 basis-64 flex-col items-start gap-6 rounded-xl p-4">
                <Icon as={FolderIcon} className="size-icon-lg text-on-surface-subtle" />
                <ItemContent className="w-full">
                  <ItemTitle>{p.name}</ItemTitle>
                  <ItemDescription numberOfLines={2}>{p.description}</ItemDescription>
                  <Text className="mt-2 text-caption text-on-surface-subtle">Güncellendi: {p.updated}</Text>
                </ItemContent>
              </Item>
            ))}
          </View>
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
      <Tabs value={tab} onValueChange={setTab}>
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
            <IconAction label="Çıktılarda ara" icon={SearchIcon} />
            <IconAction label="Süz ve sırala" icon={ListFilterIcon} />
            <IconAction label="Liste görünümü" icon={ListIcon} />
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
            {list.length ? (
              <View className="flex-row flex-wrap gap-4">
                {list.map((a) => (
                  <ArtifactCard key={a.id} artifact={a} className="min-w-64 flex-1 basis-64" />
                ))}
              </View>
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
    <View className="flex-row flex-wrap gap-x-6 gap-y-4">
      {TASK_TEMPLATES.map((t) => (
        <Item
          key={t.id}
          size="sm"
          className="min-w-64 flex-1 basis-80 items-start"
          onPress={() => setTasks((list) => (list.some((x) => x.id === t.id) ? list : [...list, t]))}
        >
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
            <IconAction label="Görevlerde ara" icon={SearchIcon} />
            <IconAction label="Görevleri süz" icon={ListFilterIcon} />
            <IconAction label="Görevleri sırala" icon={ArrowDownUpIcon} />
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
                  <Text>Sohbetle oluştur</Text>
                </DropdownMenuItem>
                <DropdownMenuItem onPress={() => setTab("templates")}>
                  <Icon as={SettingsIcon} />
                  <Text>Elle kur</Text>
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
                  <Icon as={TimerIcon} />
                </EmptyMedia>
                <EmptyDescription>Henüz zamanlanmış görev yok.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="secondary" size="sm" onPress={() => setTab("templates")}>
                  <Text>Elle kur</Text>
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
                    <Button variant="ghost" size="sm" onPress={() => setTasks((list) => list.filter((x) => x.id !== t.id))}>
                      <Text>Kaldır</Text>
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
      <Tabs value={tab} onValueChange={setTab}>
        <PageToolbar>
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
            <IconAction label="Sohbetlerde ara" icon={SearchIcon} />
            <Button variant="secondary" size="sm">
              <Text>Seç</Text>
            </Button>
            <Button size="sm" onPress={onNewChat}>
              <Text>Yeni sohbet</Text>
            </Button>
          </PageActions>
        </PageToolbar>
        <TabsContent value={tab}>
          <View role="list" aria-label="Sohbetler" className="-mx-3 mt-7">
            {rows.map((r) => (
              <View key={r.title} role="listitem" className="flex-row items-center">
                <Item onPress={() => onOpenConversation(r.conversation)} style={{ minHeight: 52 }} className="flex-1 rounded-md px-3">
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
                    <DropdownMenuItem>
                      <Text>Arşivle</Text>
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive">
                      <Text>Sil</Text>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </View>
            ))}
          </View>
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

export function ExplorePage() {
  return (
    <Page>
      <PageHeader>
        <PageTitle>Keşfet</PageTitle>
        <Badge>
          <Text>Beta</Text>
        </Badge>
      </PageHeader>
      <Empty className="mt-16">
        <EmptyHeader>
          <EmptyMedia>
            <Icon as={StickyNoteIcon} />
          </EmptyMedia>
          <EmptyTitle>Yakında</EmptyTitle>
          <EmptyDescription>Bu sayfa 4. aşamada gelecek.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Page>
  );
}
