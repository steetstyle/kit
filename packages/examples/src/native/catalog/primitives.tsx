import { AspectRatio, Avatar, AvatarFallback, Badge, Button, Icon, Progress, Separator, Skeleton, Spinner, Text } from "@kit/ui-native";
import { PlusIcon, Trash2Icon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import type { NativeCases } from "../../shared/catalog";

const TONES = ["neutral", "brand", "positive", "warning", "negative", "info"] as const;
const VARIANTS = ["primary", "secondary", "outline", "ghost", "destructive", "destructive-outline", "link"] as const;

const tones = (appearance: "soft" | "solid" | "outline") => () => (
  <View className="flex-row flex-wrap gap-2">
    {TONES.map((t) => (
      <Badge key={t} tone={t} appearance={appearance}>
        <Text>{t}</Text>
      </Badge>
    ))}
  </View>
);

function LiveProgress() {
  const [value, setValue] = React.useState(40);
  return (
    <View className="flex-row items-center gap-3">
      <Progress value={value} aria-label="Yükleme" className="flex-1" />
      <Button size="xs" variant="outline" onPress={() => setValue((v) => (v >= 100 ? 0 : v + 20))}>
        <Text>+20</Text>
      </Button>
    </View>
  );
}

export const aspectRatio: NativeCases<"aspect-ratio"> = {
  Wide: () => (
    <AspectRatio ratio={16 / 9} className="items-center justify-center rounded-lg bg-surface-3">
      <Text variant="caption">16 / 9</Text>
    </AspectRatio>
  ),
  Square: () => (
    <View className="w-40">
      <AspectRatio ratio={1} className="items-center justify-center rounded-lg bg-surface-3">
        <Text variant="caption">1 / 1</Text>
      </AspectRatio>
    </View>
  ),
};

export const avatar: NativeCases<"avatar"> = {
  Sizes: () => (
    <View className="flex-row items-center gap-3">
      {(["sm", "md", "lg", "xl"] as const).map((s) => (
        <Avatar key={s} size={s} alt="Şule Yılmaz">
          <AvatarFallback>
            <Text>ŞY</Text>
          </AvatarFallback>
        </Avatar>
      ))}
    </View>
  ),
  Fallback: () => (
    <View className="flex-row items-center gap-2">
      {[
        ["ÇI", "Çağla Işık"],
        ["ÖŞ", "Ömer Şahin"],
        ["İG", "İpek Güneş"],
      ].map(([initials, name]) => (
        <Avatar key={initials} alt={name}>
          <AvatarFallback>
            <Text>{initials}</Text>
          </AvatarFallback>
        </Avatar>
      ))}
    </View>
  ),
};

export const badge: NativeCases<"badge"> = { Soft: tones("soft"), Solid: tones("solid"), Outline: tones("outline") };

export const button: NativeCases<"button"> = {
  Variants: () => (
    <View className="flex-row flex-wrap gap-2">
      {VARIANTS.map((v) => (
        <Button key={v} variant={v}>
          <Text>{v}</Text>
        </Button>
      ))}
    </View>
  ),
  Sizes: () => (
    <View className="flex-row flex-wrap items-center gap-2">
      {(["xs", "sm", "md", "lg"] as const).map((s) => (
        <Button key={s} size={s}>
          <Text>{s}</Text>
        </Button>
      ))}
    </View>
  ),
  Icon: () => (
    <View className="flex-row flex-wrap items-center gap-2">
      <Button>
        <Icon as={PlusIcon} />
        <Text>Ekle</Text>
      </Button>
      <Button variant="destructive">
        <Icon as={Trash2Icon} />
        <Text>Sil</Text>
      </Button>
      {(["icon-sm", "icon", "icon-lg"] as const).map((s) => (
        <Button key={s} size={s} variant="outline" aria-label={`Ekle ${s}`}>
          <Icon as={PlusIcon} />
        </Button>
      ))}
    </View>
  ),
  States: () => (
    <View className="flex-row flex-wrap gap-2">
      <Button loading>
        <Text>Gönderiliyor</Text>
      </Button>
      <Button disabled>
        <Text>Pasif</Text>
      </Button>
      <Button variant="outline" disabled>
        <Text>Pasif</Text>
      </Button>
    </View>
  ),
};

export const progress: NativeCases<"progress"> = {
  Values: () => (
    <View className="gap-3">
      {[0, 40, 100].map((v) => (
        <Progress key={v} value={v} aria-label={`İlerleme %${v}`} />
      ))}
    </View>
  ),
  Live: () => <LiveProgress />,
};

export const separator: NativeCases<"separator"> = {
  Horizontal: () => (
    <View className="w-72 gap-3">
      <Text>Sipariş 1042</Text>
      <Separator />
      <Text>Kargoda</Text>
    </View>
  ),
  Vertical: () => (
    <View className="h-5 flex-row items-center gap-3">
      <Text>Ayrıntı</Text>
      <Separator orientation="vertical" />
      <Text>Kargo</Text>
      <Separator orientation="vertical" decorative={false} />
      <Text>Fatura</Text>
    </View>
  ),
};

export const skeleton: NativeCases<"skeleton"> = {
  Lines: () => (
    <View className="gap-2">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/2" />
    </View>
  ),
  Card: () => (
    <View className="flex-row items-center gap-3">
      <Skeleton className="size-control-md rounded-full" />
      <View className="flex-1 gap-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </View>
    </View>
  ),
};

export const spinner: NativeCases<"spinner"> = {
  Default: () => <Spinner />,
  Button: () => (
    <Button loading>
      <Text>Kaydediliyor</Text>
    </Button>
  ),
};
