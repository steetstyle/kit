import { Alert, AlertDescription, AlertTitle, Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, toast } from "@kit/ui";
import { SearchXIcon, ShoppingBagIcon } from "lucide-react";
import type { WebCaseSet } from "../../shared/catalog";
import { ALERT_TEXT, ALERT_TONES } from "../../shared/layout-demo";

export const alert: WebCaseSet<"alert"> = {
  Tones: () => (
    <div className="flex max-w-xl flex-col gap-3">
      {ALERT_TONES.map((t) => (
        <Alert key={t} tone={t}>
          <AlertTitle>{ALERT_TEXT[t][0]}</AlertTitle>
          <AlertDescription>{ALERT_TEXT[t][1]}</AlertDescription>
        </Alert>
      ))}
    </div>
  ),
  Action: () => (
    <Alert tone="warning" className="max-w-xl" action={<Button size="sm" variant="outline">Stok ekle</Button>}>
      <AlertTitle>Stok azaldı</AlertTitle>
      <AlertDescription>Çay demliğinden 3 adet kaldı.</AlertDescription>
    </Alert>
  ),
};

export const empty: WebCaseSet<"empty"> = {
  Action: () => (
    <Empty className="max-w-lg border border-dashed border-line">
      <EmptyHeader>
        <EmptyMedia>
          <ShoppingBagIcon />
        </EmptyMedia>
        <EmptyTitle>Henüz sipariş yok</EmptyTitle>
        <EmptyDescription>İlk siparişiniz geldiğinde burada görünür.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Bağlantıyı kopyala</Button>
      </EmptyContent>
    </Empty>
  ),
  Search: () => (
    <Empty className="max-w-lg">
      <EmptyHeader>
        <EmptyMedia>
          <SearchXIcon />
        </EmptyMedia>
        <EmptyTitle>Sonuç yok</EmptyTitle>
        <EmptyDescription>"Şırnak" için sipariş bulunamadı.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};

export const toastCases: WebCaseSet<"toast"> = {
  Tones: () => (
    <div className="flex gap-2">
      <Button onClick={() => toast("Taslak kaydedildi")}>Bilgi</Button>
      <Button variant="secondary" onClick={() => toast.success("Ödeme alındı")}>
        Başarılı
      </Button>
      <Button variant="destructive" onClick={() => toast.error("Kart reddedildi")}>
        Hata
      </Button>
    </div>
  ),
};
