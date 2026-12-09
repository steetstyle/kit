import { tokens, type Density, type ThemeName } from "@kit/tokens";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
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
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Textarea,
  useTheme,
} from "@kit/ui-native";
import { PlusIcon, Trash2Icon } from "lucide-react-native";
import * as React from "react";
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
        </CardContent>
      </Card>
      <Separator />
      <Text variant="caption">Renkler, ölçüler ve yazı tipleri tokens/kit.tokens.json dosyasından gelir.</Text>
    </ScrollView>
  );
}
