import { tokens, type Density, type ThemeName } from "@kit/tokens";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Alert,
  AlertDescription,
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  Icon,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Label,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  RadioGroup,
  RadioGroupItem,
  Progress,
  ScrollArea,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Slider,
  Switch,
  useTheme,
  Text,
  Textarea,
  Calendar,
  type DateRange,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Combobox,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
  DatePicker,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  REGEXP_ONLY_DIGITS,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ColumnDef,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuTrigger,
  DataTable,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarTrigger,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  Bar,
  BarChart,
  CartesianGrid,
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  Line,
  LineChart,
  XAxis,
  Area,
  AreaChart,
  Candlestick,
  Cell,
  ChartStat,
  ComposedChart,
  Funnel,
  FunnelChart,
  LabelList,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ReferenceLine,
  Scatter,
  ScatterChart,
  Sparkline,
  YAxis,
  FunnelSteps,
  movingAverage,
  RetentionGrid,
  AspectRatio,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Spinner,
} from "@kit/ui-native";
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, InboxIcon, ItalicIcon, PackageIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react-native";
import * as React from "react";
import { DEPTH, depthConfig, FUNNEL_STEPS, LIFECYCLE, lifecycleConfig, maConfig, RETENTION, RETENTION_PERIODS } from "../shared/chart-demo";
import { CHANNELS, channelConfig, FUNNEL, funnelConfig, KPIS, MONTHLY, monthlyConfig, ORDERS as BASKETS, ordersConfig, PRICES, pricesConfig, SKILLS, skillsConfig } from "../shared/chart-demo";
import { ScrollView, View } from "react-native";

const themeNames = Object.keys(tokens.themes) as ThemeName[];
const densities = (Object.keys(tokens.density) as Density[]).filter((d) => !d.startsWith("$"));

function Chooser<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <View className="gap-1.5">
      <Text variant="label">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((o) => (
          <Button key={o.value} size="sm" variant={o.value === value ? "primary" : "outline"} onPress={() => onChange(o.value)}>
            <Text>{o.label}</Text>
          </Button>
        ))}
      </View>
    </View>
  );
}

/** The same screen as the web Showcase, built from @kit/ui-native. */
export function Showcase() {
  const { theme, setTheme, mode, setMode, density, setDensity } = useTheme();
  const [checked, setChecked] = React.useState(true);
  const [news, setNews] = React.useState(true);
  const [ship, setShip] = React.useState("standard");
  const [tab, setTab] = React.useState("form");
  const [progress, setProgress] = React.useState(64);
  const [volume, setVolume] = React.useState([40]);

  return (
    <ScrollView className="flex-1 bg-surface-2" contentContainerClassName="gap-stack-page p-4 pb-16">
      <View className="gap-1">
        <Text variant="h1">Kit UI</Text>
        <Text variant="lead">Tek token kaynağı, web ve React Native için aynı bileşenler.</Text>
      </View>

      <Card>
        <CardHeader>
          <CardTitle>Görünüm</CardTitle>
        </CardHeader>
        <CardContent className="gap-stack-form">
          <Chooser label="Tema" value={theme} onChange={setTheme} options={themeNames.map((n) => ({ value: n, label: tokens.themes[n].label }))} />
          <Chooser label="Mod" value={mode} onChange={setMode} options={[{ value: "system", label: "Sistem" }, { value: "light", label: "Açık" }, { value: "dark", label: "Koyu" }]} />
          <Chooser label="Yoğunluk" value={density} onChange={setDensity} options={densities.map((d) => ({ value: d, label: d }))} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader action={<Button size="icon-sm" variant="ghost" aria-label="Ekle"><Icon as={PlusIcon} /></Button>}>
          <CardTitle>Butonlar</CardTitle>
          <CardDescription>Web ile aynı varyantlar ve boyutlar.</CardDescription>
        </CardHeader>
        <CardContent className="flex-row flex-wrap gap-2">
          <Button><Text>Kaydet</Text></Button>
          <Button variant="secondary"><Text>Taslak</Text></Button>
          <Button variant="outline"><Text>Önizle</Text></Button>
          <Button variant="ghost"><Text>Vazgeç</Text></Button>
          <Button variant="destructive"><Icon as={Trash2Icon} /><Text>Sil</Text></Button>
          <Button variant="link"><Text>Ayrıntılar</Text></Button>
          <Button loading><Text>Gönderiliyor</Text></Button>
          <Button disabled><Text>Pasif</Text></Button>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="form"><Text>Form</Text></TabsTrigger>
          <TabsTrigger value="feedback"><Text>Geri bildirim</Text></TabsTrigger>
          <TabsTrigger value="loading"><Text>Yükleniyor</Text></TabsTrigger>
        </TabsList>
        <TabsContent value="form">
          <Card>
            <CardContent className="gap-stack-form">
              <Field label="Ad soyad" required>
                <Input placeholder="Şule Yılmaz" />
              </Field>
              <Field label="E-posta" error="Geçerli bir e-posta adresi yazın.">
                <Input keyboardType="email-address" defaultValue="sule@" autoCapitalize="none" />
              </Field>
              <Field label="Şehir" description="Teslimat adresi için.">
                <Select defaultValue={{ value: "izmir", label: "İzmir" }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Şehir seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="istanbul" label="İstanbul" />
                    <SelectItem value="izmir" label="İzmir" />
                    <SelectItem value="ankara" label="Ankara" />
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Not">
                <Textarea placeholder="Kapıda ödeme istiyorum…" />
              </Field>
              <View className="flex-row items-center gap-2">
                <Checkbox checked={checked} onCheckedChange={setChecked} aria-labelledby="terms" />
                <Label nativeID="terms" onPress={() => setChecked((c) => !c)}>Koşulları okudum</Label>
              </View>
              <RadioGroup value={ship} onValueChange={setShip} className="flex-row gap-4">
                {[["standard", "Standart"], ["express", "Hızlı"]].map(([v, l]) => (
                  <View key={v} className="flex-row items-center gap-2">
                    <RadioGroupItem value={v} aria-labelledby={`ship-${v}`} />
                    <Label nativeID={`ship-${v}`} onPress={() => setShip(v)}>{l}</Label>
                  </View>
                ))}
              </RadioGroup>
              <View className="flex-row items-center gap-2">
                <Switch checked={news} onCheckedChange={setNews} aria-labelledby="news" />
                <Label nativeID="news" onPress={() => setNews((n) => !n)}>Kampanyalardan haberdar et</Label>
              </View>
            </CardContent>
            <CardFooter className="justify-end">
              <Button variant="ghost"><Text>Vazgeç</Text></Button>
              <Button><Text>Kaydet</Text></Button>
            </CardFooter>
          </Card>
        </TabsContent>
        <TabsContent value="feedback">
          <Card>
            <CardContent className="gap-3">
              <Alert tone="info">
                <AlertTitle>Yeni sürüm hazır</AlertTitle>
                <AlertDescription>Güncellemek için uygulamayı yeniden açın.</AlertDescription>
              </Alert>
              <Alert tone="positive"><AlertTitle>Ödeme alındı</AlertTitle></Alert>
              <Alert tone="warning"><AlertTitle>Stok azalıyor</AlertTitle></Alert>
              <Alert tone="negative"><AlertTitle>Bağlantı kurulamadı</AlertTitle></Alert>
              <View className="flex-row flex-wrap gap-2">
                {(["neutral", "brand", "positive", "warning", "negative", "info"] as const).map((t) => (
                  <Badge key={t} tone={t}><Text>{t}</Text></Badge>
                ))}
              </View>
              <View className="flex-row flex-wrap gap-2">
                {(["neutral", "brand", "positive", "warning", "negative", "info"] as const).map((t) => (
                  <Badge key={t} tone={t} appearance="solid"><Text>{t}</Text></Badge>
                ))}
              </View>
              <View className="flex-row items-center gap-3">
                <Progress value={progress} aria-label="Yükleme durumu" className="flex-1" />
                <Button size="xs" variant="outline" onPress={() => setProgress((p) => (p >= 100 ? 0 : p + 12))}><Text>+12</Text></Button>
              </View>
              <View className="flex-row items-center gap-2">
                <Avatar alt="Çağla Işık"><AvatarFallback><Text>ÇI</Text></AvatarFallback></Avatar>
                <Avatar alt="Ömer Şahin"><AvatarFallback><Text>ÖŞ</Text></AvatarFallback></Avatar>
              </View>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="loading" className="gap-2">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-table-row" />)}
        </TabsContent>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>Katmanlar</CardTitle>
          <CardDescription>PortalHost ThemeProvider içinde, temayı taşır.</CardDescription>
        </CardHeader>
        <CardContent className="flex-row flex-wrap gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline"><Text>Diyalog</Text></Button>
            </DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader>
                <DialogTitle>Sipariş iptal edilsin mi?</DialogTitle>
                <DialogDescription>Bu işlem geri alınamaz.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild><Button variant="ghost"><Text>Vazgeç</Text></Button></DialogClose>
                <Button variant="destructive"><Text>İptal et</Text></Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline"><Text>Menü</Text></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem><Text>Düzenle</Text></DropdownMenuItem>
              <DropdownMenuItem><Text>Kopyala</Text></DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive"><Text>Sil</Text></DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive-outline"><Text>Mağazayı sil</Text></Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Mağaza silinsin mi?</AlertDialogTitle>
                <AlertDialogDescription>Ürünler ve siparişler kalıcı olarak silinir.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel><Text>Vazgeç</Text></AlertDialogCancel>
                <AlertDialogAction variant="destructive"><Text>Kalıcı olarak sil</Text></AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Gezinme ve listeler</CardTitle>
          <CardDescription>Web ile aynı adlar ve props.</CardDescription>
        </CardHeader>
        <CardContent className="gap-stack-form">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink onPress={() => {}}><Text>Siparişler</Text></BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Sipariş no. 1042</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <InputGroup>
            <InputGroupAddon><Icon as={SearchIcon} /></InputGroupAddon>
            <InputGroupInput placeholder="Sipariş ara…" aria-label="Sipariş ara" />
          </InputGroup>
          <InputGroup>
            <InputGroupText>₺</InputGroupText>
            <InputGroupInput keyboardType="decimal-pad" defaultValue="1.240,00" aria-label="Tutar" />
          </InputGroup>
          <View className="gap-2">
            <Label nativeID="volume">Ses düzeyi: {volume[0]}</Label>
            <Slider value={volume} onValueChange={setVolume} aria-labelledby="volume" />
          </View>
          <View className="flex-row flex-wrap items-center gap-3">
            <ToggleGroup type="single" defaultValue="sol" variant="outline">
              <ToggleGroupItem value="sol" aria-label="Sola hizala"><Icon as={AlignLeftIcon} /></ToggleGroupItem>
              <ToggleGroupItem value="orta" aria-label="Ortala"><Icon as={AlignCenterIcon} /></ToggleGroupItem>
              <ToggleGroupItem value="sag" aria-label="Sağa hizala"><Icon as={AlignRightIcon} /></ToggleGroupItem>
            </ToggleGroup>
            <Toggle aria-label="Kalın"><Icon as={BoldIcon} /></Toggle>
            <Toggle defaultPressed aria-label="İtalik"><Icon as={ItalicIcon} /></Toggle>
            <ButtonGroup aria-label="Görünüm">
              <Button variant="outline" size="sm"><Text>Liste</Text></Button>
              <Button variant="outline" size="sm"><Text>Kart</Text></Button>
            </ButtonGroup>
          </View>
          <Accordion type="single" collapsible defaultValue="kargo">
            <AccordionItem value="kargo">
              <AccordionTrigger><Text>Kargo ne kadar sürer?</Text></AccordionTrigger>
              <AccordionContent><Text>İstanbul içi ertesi gün, diğer şehirler 2–3 iş günü.</Text></AccordionContent>
            </AccordionItem>
            <AccordionItem value="iade">
              <AccordionTrigger><Text>İade nasıl yapılır?</Text></AccordionTrigger>
              <AccordionContent><Text>14 gün içinde ücretsiz iade edebilirsiniz.</Text></AccordionContent>
            </AccordionItem>
          </Accordion>
          <Item variant="outline" onPress={() => {}}>
            <ItemMedia><Icon as={PackageIcon} /></ItemMedia>
            <ItemContent>
              <ItemTitle>Sipariş no. 1042 kargoda</ItemTitle>
              <ItemDescription>Şule Yılmaz · İzmir · 2 ürün</ItemDescription>
            </ItemContent>
          </Item>
          <ScrollArea horizontal contentContainerClassName="gap-2">
            {["Ankara", "Çanakkale", "İstanbul", "İzmir", "Muğla", "Şanlıurfa", "Uşak"].map((c) => (
              <Badge key={c} tone="neutral"><Text>{c}</Text></Badge>
            ))}
          </ScrollArea>
          <Pagination>
            <PaginationContent>
              <PaginationItem><PaginationPrevious onPress={() => {}}>Önceki</PaginationPrevious></PaginationItem>
              <PaginationItem><PaginationLink onPress={() => {}}><Text>1</Text></PaginationLink></PaginationItem>
              <PaginationItem><PaginationLink isActive onPress={() => {}}><Text>2</Text></PaginationLink></PaginationItem>
              <PaginationItem><PaginationNext onPress={() => {}}>Sonraki</PaginationNext></PaginationItem>
            </PaginationContent>
          </Pagination>
          <Empty className="border border-line">
            <EmptyHeader>
              <EmptyMedia><Icon as={InboxIcon} /></EmptyMedia>
              <EmptyTitle>Henüz mesaj yok</EmptyTitle>
              <EmptyDescription>Müşteriler yazdığında burada görünür.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      </Card>
      <FormExtras />
      <ShellExtras />
      <ChartExtras />
      <ChartFamilies />
      <AnalyticsTools />
      <BasicsExtras />
      <Separator />
      <Text variant="caption">Renkler, ölçüler ve yazı tipleri tokens/kit.tokens.json dosyasından gelir.</Text>
    </ScrollView>
  );
}

const CITIES = ["Adana", "Ankara", "Çanakkale", "İstanbul", "İzmir", "Muğla", "Şanlıurfa", "Uşak"].map((c) => ({ value: c.toLocaleLowerCase("tr"), label: c }));

/** Calendar, date picker, combobox, command, one-time code, drawer, carousel and resizable panels. */
function FormExtras() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 11, 10));
  const [range, setRange] = React.useState<DateRange | undefined>({ from: new Date(2026, 11, 14), to: new Date(2026, 11, 18) });
  const [code, setCode] = React.useState("");
  const [palette, setPalette] = React.useState(false);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tarih, arama ve kod</CardTitle>
        <CardDescription>Takvim, tarih seçici, arama kutulu liste, tek kullanımlık kod, çekmece, kaydırmalı görünüm.</CardDescription>
      </CardHeader>
      <CardContent className="gap-stack-form">
        <Field label="Teslim tarihi">
          <DatePicker locale="tr-TR" value={date} onValueChange={setDate} placeholder="Tarih seçin" />
        </Field>
        <Calendar mode="range" locale="tr-TR" selected={range} onSelect={setRange} className="self-start border border-line rounded-md" />
        <Field label="Şehir" description="Yazarak arayın.">
          <Combobox options={CITIES} placeholder="Şehir seçin" searchPlaceholder="Şehir ara…" emptyText="Şehir bulunamadı." />
        </Field>
        <Command className="border border-line">
          <CommandInput placeholder="Komut ara…" />
          <CommandList>
            <CommandEmpty>Sonuç yok.</CommandEmpty>
            <CommandGroup heading="Siparişler">
              <CommandItem><Text>Yeni sipariş</Text></CommandItem>
              <CommandItem><Text>Siparişleri dışa aktar</Text></CommandItem>
            </CommandGroup>
            <CommandGroup heading="Ayarlar">
              <CommandItem><Text>Şirket bilgileri</Text></CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
        <Button variant="outline" className="self-start" onPress={() => setPalette(true)}>
          <Text>Komut paletini aç</Text>
        </Button>
        <CommandDialog open={palette} onOpenChange={setPalette} title="Komut paleti" description="Bir komut arayın ve çalıştırın">
          <CommandInput placeholder="Komut ara…" />
          <CommandList>
            <CommandEmpty>Sonuç yok.</CommandEmpty>
            <CommandGroup heading="Siparişler">
              <CommandItem value="Yeni sipariş" onSelect={() => setPalette(false)}>
                <Text className="flex-1">Yeni sipariş</Text>
                <CommandShortcut>⌘N</CommandShortcut>
              </CommandItem>
              <CommandItem value="Siparişleri dışa aktar" onSelect={() => setPalette(false)}>
                <Text className="flex-1">Siparişleri dışa aktar</Text>
                <CommandShortcut>⇧⌘E</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
        <Field label="Doğrulama kodu" description="SMS ile gelen 6 haneli kod.">
          <InputOTP maxLength={6} value={code} onChange={setCode} pattern={REGEXP_ONLY_DIGITS}>
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </Field>
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline" className="self-start"><Text>Sepeti aç</Text></Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Sepetim</DrawerTitle>
              <DrawerDescription>2 ürün · 1.249,90 ₺</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <Button><Text>Ödemeye geç</Text></Button>
              <DrawerClose asChild>
                <Button variant="outline"><Text>Alışverişe devam et</Text></Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <View className="mx-10">
          <Carousel>
            <CarouselContent>
              {["Ürün 1", "Ürün 2", "Ürün 3"].map((t) => (
                <CarouselItem key={t}>
                  <View className="h-32 items-center justify-center rounded-md bg-neutral-subtle">
                    <Text variant="h3">{t}</Text>
                  </View>
                </CarouselItem>
              ))}
            </CarouselContent>
            <View className="mt-2 flex-row justify-center gap-2">
              <CarouselPrevious />
              <CarouselNext />
            </View>
          </Carousel>
        </View>
        <View className="h-32 rounded-md border border-line">
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel defaultSize={35} minSize={20}>
              <View className="flex-1 items-center justify-center"><Text>Liste</Text></View>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={65}>
              <View className="flex-1 items-center justify-center"><Text>Ayrıntı</Text></View>
            </ResizablePanel>
          </ResizablePanelGroup>
        </View>
      </CardContent>
    </Card>
  );
}

interface Order {
  id: string;
  musteri: string;
  sehir: string;
}

const ORDERS: Order[] = [
  { id: "1042", musteri: "Şule Yılmaz", sehir: "İzmir" },
  { id: "1043", musteri: "Çağla Işık", sehir: "Çanakkale" },
  { id: "1044", musteri: "Ömer Şahin", sehir: "Şanlıurfa" },
  { id: "1045", musteri: "Gül Uçar", sehir: "Uşak" },
];

const ORDER_COLUMNS: ColumnDef<Order>[] = [
  { accessorKey: "id", header: "No" },
  { accessorKey: "musteri", header: "Müşteri" },
  { accessorKey: "sehir", header: "Şehir" },
];

/** Hover card, context menu, menubar, navigation menu, sidebar and data table. */
function ShellExtras() {
  const [menu, setMenu] = React.useState<string | undefined>();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Menüler ve tablo</CardTitle>
        <CardDescription>Önizleme kartı, bağlam menüsü, menü çubuğu, gezinme menüsü, kenar çubuğu, veri tablosu.</CardDescription>
      </CardHeader>
      <CardContent className="gap-stack-form">
        <HoverCard>
          <HoverCardTrigger asChild>
            <Button variant="link" className="self-start"><Text>@şule.yılmaz</Text></Button>
          </HoverCardTrigger>
          <HoverCardContent>
            <Text variant="label">Şule Yılmaz</Text>
            <Text className="text-on-surface-subtle">İzmir · 42 sipariş</Text>
          </HoverCardContent>
        </HoverCard>
        <ContextMenu>
          <ContextMenuTrigger>
            <View className="h-24 items-center justify-center rounded-md border border-dashed border-line">
              <Text className="text-on-surface-subtle">Siparişe basılı tutun</Text>
            </View>
          </ContextMenuTrigger>
          <ContextMenuContent className="w-56">
            <ContextMenuLabel>Sipariş 1042</ContextMenuLabel>
            <ContextMenuItem><Text>Ayrıntıları aç</Text></ContextMenuItem>
            <ContextMenuItem variant="destructive"><Text>Siparişi iptal et</Text></ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <Menubar>
          <MenubarMenu value="dosya">
            <MenubarTrigger><Text>Dosya</Text></MenubarTrigger>
            <MenubarContent>
              <MenubarItem><Text>Yeni sipariş</Text></MenubarItem>
              <MenubarItem><Text>Dışa aktar</Text></MenubarItem>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <NavigationMenu value={menu} onValueChange={setMenu}>
          <NavigationMenuList>
            <NavigationMenuItem value="urunler">
              <NavigationMenuTrigger><Text>Ürünler</Text></NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink><Text>Çekirdek kahve</Text></NavigationMenuLink>
                <NavigationMenuLink><Text>Rize çayı</Text></NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <View className="h-64 overflow-hidden rounded-md border border-line">
          <SidebarProvider>
            <Sidebar label="Ana gezinme" className="w-48">
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel>Yönetim</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      <SidebarMenuItem><SidebarMenuButton isActive><Icon as={PackageIcon} /><Text>Siparişler</Text></SidebarMenuButton></SidebarMenuItem>
                      <SidebarMenuItem><SidebarMenuButton><Icon as={SearchIcon} /><Text>Arama</Text></SidebarMenuButton></SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>
            <SidebarInset className="p-2">
              <SidebarTrigger />
            </SidebarInset>
          </SidebarProvider>
        </View>
        <DataTable aria-label="Siparişler" locale="tr-TR" columns={ORDER_COLUMNS} data={ORDERS} pageSize={3} getRowId={(r) => r.id} />
      </CardContent>
    </Card>
  );
}

const CHART_DATA = [
  { ay: "Ağustos", satis: 186, iade: 80 },
  { ay: "Eylül", satis: 305, iade: 200 },
  { ay: "Ekim", satis: 237, iade: 120 },
  { ay: "Kasım", satis: 273, iade: 190 },
  { ay: "Aralık", satis: 209, iade: 130 },
];
const CHART_CONFIG = {
  satis: { label: "Satış", color: "chart-1" },
  iade: { label: "İade", color: "chart-2" },
} satisfies ChartConfig;

/** Bar and line chart; press a bar or point to see its values. */
function ChartExtras() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Grafikler</CardTitle>
        <CardDescription>Bir sütuna veya noktaya dokunun.</CardDescription>
      </CardHeader>
      <CardContent className="gap-stack-form">
        <ChartContainer config={CHART_CONFIG} className="h-56">
          <BarChart data={CHART_DATA} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={(v: string) => v.slice(0, 3)} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="satis" fill="var(--color-satis)" radius={4} />
            <Bar dataKey="iade" fill="var(--color-iade)" radius={4} />
          </BarChart>
        </ChartContainer>
        <ChartContainer config={CHART_CONFIG} className="h-56">
          <LineChart data={CHART_DATA} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={(v: string) => v.slice(0, 3)} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line dataKey="satis" type="monotone" stroke="var(--color-satis)" strokeWidth={2} dot={false} />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

/** Every chart family: analytics (KPI, sparkline), area, horizontal bars, pie / donut, radar, scatter, funnel and candles. */
function ChartFamilies() {
  const short = (v: string) => v.slice(0, 3);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Grafik türleri</CardTitle>
        <CardDescription>Analitik, istatistik, huni ve borsa gösterimleri.</CardDescription>
      </CardHeader>
      <CardContent className="gap-stack-form">
        <View className="flex-row flex-wrap gap-3">
          {KPIS.map((k) => (
            <ChartStat key={k.label} label={k.label} value={k.value} delta={k.delta} deltaLabel="geçen aya göre" trend={k.trend} increaseLabel="Artış" decreaseLabel="Düşüş" locale="tr-TR" className="min-w-40 flex-1" />
          ))}
        </View>
        <View className="flex-row items-center gap-3">
          <Text>Haftalık ziyaret</Text>
          <Sparkline data={MONTHLY.map((m) => m.ziyaret)} aria-label="Haftalık ziyaret artıyor" />
        </View>
        <ChartContainer config={monthlyConfig} className="h-56">
          <AreaChart data={MONTHLY} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={short} />
            <YAxis width={32} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area dataKey="iade" type="monotone" stackId="a" fill="var(--color-iade)" />
            <Area dataKey="satis" type="monotone" stackId="a" fill="var(--color-satis)" />
          </AreaChart>
        </ChartContainer>
        <ChartContainer config={monthlyConfig} className="h-56">
          <BarChart data={MONTHLY} layout="vertical" accessibilityLayer>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="ay" tickLine={false} axisLine={false} width={64} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="satis" stackId="a" fill="var(--color-satis)" />
            <Bar dataKey="iade" stackId="a" fill="var(--color-iade)" radius={4} />
          </BarChart>
        </ChartContainer>
        <ChartContainer config={monthlyConfig} className="h-56">
          <ComposedChart data={MONTHLY} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={short} />
            <YAxis tickLine={false} axisLine={false} width={32} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="satis" fill="var(--color-satis)" radius={4} />
            <Line dataKey="hedef" stroke="var(--color-hedef)" dot={false} />
            <ReferenceLine y={250} label="Yıllık hedef" />
          </ComposedChart>
        </ChartContainer>
        <ChartContainer config={channelConfig} className="h-56">
          <PieChart accessibilityLayer>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Pie data={CHANNELS} dataKey="pay" nameKey="kanal" innerRadius="55%" paddingAngle={2}>
              {CHANNELS.map((c) => (
                <Cell key={c.kanal} fill={`var(--color-${c.kanal})`} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <ChartContainer config={skillsConfig} className="h-64">
          <RadarChart data={SKILLS} accessibilityLayer>
            <PolarGrid />
            <PolarAngleAxis dataKey="olcu" />
            <ChartLegend content={<ChartLegendContent />} />
            <Radar dataKey="ekipA" fill="var(--color-ekipA)" />
            <Radar dataKey="ekipB" fill="var(--color-ekipB)" />
          </RadarChart>
        </ChartContainer>
        <ChartContainer config={ordersConfig} className="h-56">
          <ScatterChart accessibilityLayer>
            <CartesianGrid />
            <XAxis type="number" dataKey="sepet" />
            <YAxis type="number" dataKey="sure" width={32} />
            <Scatter name="siparis" data={BASKETS} fill="var(--color-siparis)" />
          </ScatterChart>
        </ChartContainer>
        <ChartContainer config={funnelConfig} className="h-56">
          <FunnelChart accessibilityLayer>
            <Funnel data={FUNNEL} dataKey="kisi" nameKey="adim">
              {FUNNEL.map((f) => (
                <Cell key={f.adim} fill={`var(--color-${f.adim})`} />
              ))}
              <LabelList position="center" />
            </Funnel>
          </FunnelChart>
        </ChartContainer>
        <ChartContainer config={pricesConfig} className="h-64">
          <ComposedChart data={PRICES} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="gun" tickLine={false} axisLine={false} />
            <YAxis domain={["auto", "auto"]} orientation="right" width={40} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Candlestick />
            <ReferenceLine y={42.5} label="Ortalama ₺42,5" />
          </ComposedChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

const PRICES_MA = movingAverage(PRICES, "close", 3);

/** Product analytics and trading tools: conversion funnel, cohort retention, lifecycle, moving average, order book depth. */
function AnalyticsTools() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Analitik araçları</CardTitle>
        <CardDescription>Dönüşüm, kohort tutma, yaşam döngüsü ve emir defteri.</CardDescription>
      </CardHeader>
      <CardContent className="gap-stack-form">
        <FunnelSteps steps={FUNNEL_STEPS} conversionLabel="dönüşüm" dropLabel="kişi ayrıldı" largestDropLabel="En büyük kayıp" />
        <RetentionGrid cohorts={RETENTION} periods={RETENTION_PERIODS} cohortLabel="Kurulum haftası" sizeLabel="Kullanıcı" />
        <ChartContainer config={lifecycleConfig} className="h-64">
          <BarChart data={LIFECYCLE} stackOffset="sign" accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="hafta" tickFormatter={(v: string) => v.slice(0, 2)} />
            <YAxis width={40} />
            <ReferenceLine y={0} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="yeni" stackId="a" fill="var(--color-yeni)" />
            <Bar dataKey="geriDonen" stackId="a" fill="var(--color-geriDonen)" />
            <Bar dataKey="uyanan" stackId="a" fill="var(--color-uyanan)" />
            <Bar dataKey="kaybedilen" stackId="a" fill="var(--color-kaybedilen)" />
          </BarChart>
        </ChartContainer>
        <ChartContainer config={{ ...pricesConfig, ...maConfig }} className="h-64">
          <ComposedChart data={PRICES_MA} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="gun" tickLine={false} axisLine={false} />
            <YAxis domain={["auto", "auto"]} orientation="right" width={40} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Candlestick />
            <Line dataKey="closeOrt" stroke="var(--color-closeOrt)" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ChartContainer>
        <ChartContainer config={depthConfig} className="h-56">
          <AreaChart data={DEPTH} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="fiyat" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} width={40} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Area dataKey="alis" type="step" fill="var(--color-alis)" stroke="var(--color-alis)" />
            <Area dataKey="satis" type="step" fill="var(--color-satis)" stroke="var(--color-satis)" />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

/** Aspect ratio, collapsible, popover and spinner. */
function BasicsExtras() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Temel parçalar</CardTitle>
        <CardDescription>Oran kutusu, açılır bölüm, açılır pencere, dönen gösterge.</CardDescription>
      </CardHeader>
      <CardContent className="gap-stack-form">
        <AspectRatio ratio={16 / 9} className="items-center justify-center rounded-md bg-neutral-subtle">
          <Text variant="label">16 / 9</Text>
        </AspectRatio>
        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="self-start"><Text>Kargo ayrıntıları</Text></Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <Text className="text-on-surface-subtle">İstanbul içi ertesi gün, diğer şehirler 2–3 iş günü.</Text>
          </CollapsibleContent>
        </Collapsible>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="self-start"><Text>Notu göster</Text></Button>
          </PopoverTrigger>
          <PopoverContent>
            <Text>Kapıda ödeme istiyorum.</Text>
          </PopoverContent>
        </Popover>
        <View className="flex-row items-center gap-3">
          <Spinner />
          <Text className="text-on-surface-subtle">Yükleniyor…</Text>
        </View>
      </CardContent>
    </Card>
  );
}
