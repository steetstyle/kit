"use client";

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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Field,
  Input,
  Kbd,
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  toast,
} from "@kit/ui";
import { MoreHorizontalIcon, PlusIcon, Trash2Icon } from "lucide-react";
import * as React from "react";
import { ThemeSwitcher } from "./theme-switcher";

const ORDERS = [
  { id: "SP-1042", customer: "Çağla Işık", total: "₺1.240,00", status: ["positive", "Teslim edildi"] },
  { id: "SP-1043", customer: "Ömer Şahin", total: "₺318,50", status: ["warning", "Kargoda"] },
  { id: "SP-1044", customer: "İpek Güneş", total: "₺89,90", status: ["negative", "İptal"] },
  { id: "SP-1045", customer: "Ümit Doğan", total: "₺2.050,00", status: ["info", "Hazırlanıyor"] },
] as const;

/** Every component in one screen, in the active theme, mode and density. */
export function Showcase() {
  const [progress, setProgress] = React.useState(64);
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-stack-page p-inset-card">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-heading-lg text-on-surface">Kit UI</h1>
          <p className="text-body-md text-on-surface-subtle">Tek token kaynağı, web ve React Native için aynı bileşenler.</p>
        </div>
        <ThemeSwitcher />
      </header>
      {/* Card titles are h3; this keeps the heading order h1 → h2 → h3 for screen readers. */}
      <h2 className="sr-only">Bileşenler</h2>

      <Card>
        <CardHeader action={<Button size="sm"><PlusIcon />Yeni sipariş</Button>}>
          <CardTitle>Butonlar</CardTitle>
          <CardDescription>Ana işlem bir tane: geri kalanı ikincil, çerçeveli ya da sade.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2">
          <Button>Kaydet</Button>
          <Button variant="secondary">Taslak</Button>
          <Button variant="outline">Önizle</Button>
          <Button variant="ghost">Vazgeç</Button>
          <Button variant="destructive"><Trash2Icon />Sil</Button>
          <Button variant="destructive-outline">Hesabı kapat</Button>
          <Button variant="link">Ayrıntılar</Button>
          <Button loading>Gönderiliyor</Button>
          <Button disabled>Pasif</Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Diğer"><MoreHorizontalIcon /></Button>
            </TooltipTrigger>
            <TooltipContent>Diğer işlemler <Kbd>⌘K</Kbd></TooltipContent>
          </Tooltip>
        </CardContent>
      </Card>

      <div className="grid gap-stack-page md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Form</CardTitle>
            <CardDescription>Etiket, açıklama ve hata ekran okuyucuya bağlı.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-stack-form">
            <Field label="Ad soyad" required>
              <Input placeholder="Şule Yılmaz" />
            </Field>
            <Field label="E-posta" error="Geçerli bir e-posta adresi yazın.">
              <Input type="email" defaultValue="sule@" />
            </Field>
            <Field label="Şehir" description="Teslimat adresi için.">
              <Select defaultValue="izmir">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="istanbul">İstanbul</SelectItem>
                  <SelectItem value="izmir">İzmir</SelectItem>
                  <SelectItem value="ankara">Ankara</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Not">
              <Textarea placeholder="Kapıda ödeme istiyorum…" />
            </Field>
            <div className="flex items-center gap-2">
              <Checkbox id="terms" defaultChecked />
              <Label htmlFor="terms">Koşulları okudum</Label>
            </div>
            <RadioGroup defaultValue="standard" className="flex gap-4">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="standard" id="ship-standard" />
                <Label htmlFor="ship-standard">Standart</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="express" id="ship-express" />
                <Label htmlFor="ship-express">Hızlı</Label>
              </div>
            </RadioGroup>
            <div className="flex items-center gap-2">
              <Switch id="news" defaultChecked />
              <Label htmlFor="news">Kampanyalardan haberdar et</Label>
            </div>
          </CardContent>
          <CardFooter className="justify-end">
            <Button variant="ghost">Vazgeç</Button>
            <Button onClick={() => toast.success("Bilgiler kaydedildi")}>Kaydet</Button>
          </CardFooter>
        </Card>

        <div className="flex flex-col gap-stack-page">
          <Card>
            <CardHeader>
              <CardTitle>Geri bildirim</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Alert tone="info">
                <AlertTitle>Yeni sürüm hazır</AlertTitle>
                <AlertDescription>Güncellemek için sayfayı yenileyin.</AlertDescription>
              </Alert>
              <Alert tone="positive"><AlertTitle>Ödeme alındı</AlertTitle></Alert>
              <Alert tone="warning"><AlertTitle>Stok azalıyor</AlertTitle></Alert>
              <Alert tone="negative" action={<Button size="sm" variant="outline">Tekrar dene</Button>}>
                <AlertTitle>Bağlantı kurulamadı</AlertTitle>
              </Alert>
              <div className="flex flex-wrap gap-2">
                {(["neutral", "brand", "positive", "warning", "negative", "info"] as const).map((t) => (
                  <Badge key={t} tone={t}>{t}</Badge>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {(["neutral", "brand", "positive", "warning", "negative", "info"] as const).map((t) => (
                  <Badge key={t} tone={t} appearance="solid">{t}</Badge>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <Progress value={progress} aria-label="Yükleme durumu" className="flex-1" />
                <Button size="xs" variant="outline" onClick={() => setProgress((p) => (p >= 100 ? 0 : p + 12))}>+12</Button>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => toast("Taslak kaydedildi", { description: "Sipariş #SP-1046" })}>Toast</Button>
                <Button size="sm" variant="secondary" onClick={() => toast.error("Kart reddedildi")}>Hata</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Katmanlar</CardTitle>
              <CardDescription>Diyalog, panel ve menü portala render olur.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Diyalog</Button>
                </DialogTrigger>
                <DialogContent size="sm">
                  <DialogHeader>
                    <DialogTitle>Sipariş iptal edilsin mi?</DialogTitle>
                    <DialogDescription>Bu işlem geri alınamaz. Müşteriye bilgi e-postası gider.</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <DialogClose asChild><Button variant="ghost">Vazgeç</Button></DialogClose>
                    <Button variant="destructive">İptal et</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">Panel</Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Filtreler</SheetTitle>
                    <SheetDescription>Siparişleri duruma göre süzün.</SheetDescription>
                  </SheetHeader>
                  <div className="flex flex-col gap-3">
                    {["Teslim edildi", "Kargoda", "İptal"].map((s) => (
                      <div key={s} className="flex items-center gap-2">
                        <Checkbox id={s} />
                        <Label htmlFor={s}>{s}</Label>
                      </div>
                    ))}
                  </div>
                </SheetContent>
              </Sheet>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">Menü</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuLabel>Sipariş</DropdownMenuLabel>
                  <DropdownMenuItem>Düzenle<DropdownMenuShortcut>⌘E</DropdownMenuShortcut></DropdownMenuItem>
                  <DropdownMenuItem>Kopyala</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive"><Trash2Icon />Sil</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Siparişler</CardTitle>
          <CardDescription>Satır yüksekliği yoğunluğa göre değişir.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">Tümü</TabsTrigger>
              <TabsTrigger value="open">Açık</TabsTrigger>
              <TabsTrigger value="loading">Yükleniyor</TabsTrigger>
            </TabsList>
            <TabsContent value="all">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Müşteri</TableHead>
                    <TableHead>Sipariş</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead className="text-right">Tutar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ORDERS.map((o, i) => (
                    <TableRow key={o.id} data-state={i === 1 ? "selected" : undefined}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar size="sm"><AvatarFallback>{o.customer.split(" ").map((w) => w[0]).join("")}</AvatarFallback></Avatar>
                          {o.customer}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-code">{o.id}</TableCell>
                      <TableCell><Badge tone={o.status[0]}>{o.status[1]}</Badge></TableCell>
                      <TableCell className="text-right">{o.total}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="open">
              <p className="py-6 text-center text-body-md text-on-surface-subtlest">Açık sipariş yok.</p>
            </TabsContent>
            <TabsContent value="loading" className="flex flex-col gap-2">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-table-row" />)}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      <Separator />
      <p className="text-caption text-on-surface-subtlest">Renkler, ölçüler ve yazı tipleri tokens/kit.tokens.json dosyasından gelir.</p>
    </div>
  );
}
