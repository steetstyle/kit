import { Alert, AlertDescription, AlertTitle, Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, Icon, Text } from "@kit/ui-native";
import { SearchXIcon, ShoppingBagIcon } from "lucide-react-native";
import { View } from "react-native";
import type { NativeCases } from "../../shared/catalog";
import { ALERT_TEXT, ALERT_TONES } from "../../shared/layout-demo";

export const alert: NativeCases<"alert"> = {
  Tones: () => (
    <View className="gap-3">
      {ALERT_TONES.map((t) => (
        <Alert key={t} tone={t}>
          <AlertTitle>{ALERT_TEXT[t][0]}</AlertTitle>
          <AlertDescription>{ALERT_TEXT[t][1]}</AlertDescription>
        </Alert>
      ))}
    </View>
  ),
  Action: () => (
    <Alert
      tone="warning"
      action={
        <Button size="sm" variant="outline">
          <Text>Stok ekle</Text>
        </Button>
      }
    >
      <AlertTitle>Stok azaldı</AlertTitle>
      <AlertDescription>Çay demliğinden 3 adet kaldı.</AlertDescription>
    </Alert>
  ),
};

export const empty: NativeCases<"empty"> = {
  Action: () => (
    <Empty className="border border-dashed border-line">
      <EmptyHeader>
        <EmptyMedia>
          <Icon as={ShoppingBagIcon} />
        </EmptyMedia>
        <EmptyTitle>Henüz sipariş yok</EmptyTitle>
        <EmptyDescription>İlk siparişiniz geldiğinde burada görünür.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>
          <Text>Bağlantıyı kopyala</Text>
        </Button>
      </EmptyContent>
    </Empty>
  ),
  Search: () => (
    <Empty>
      <EmptyHeader>
        <EmptyMedia>
          <Icon as={SearchXIcon} />
        </EmptyMedia>
        <EmptyTitle>Sonuç yok</EmptyTitle>
        <EmptyDescription>"Şırnak" için sipariş bulunamadı.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};
