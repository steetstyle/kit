import { AspectRatio, Avatar, AvatarFallback, Badge, Button, Kbd, Progress, Separator, Skeleton, Spinner } from "@kit/ui";
import { PlusIcon, Trash2Icon } from "lucide-react";
import * as React from "react";
import type { WebCaseSet } from "../../shared/catalog";

const TONES = ["neutral", "brand", "positive", "warning", "negative", "info"] as const;
const VARIANTS = ["primary", "secondary", "outline", "ghost", "destructive", "destructive-outline", "link"] as const;

const tones = (appearance: "soft" | "solid" | "outline") => () => (
  <div className="flex flex-wrap gap-2">
    {TONES.map((t) => (
      <Badge key={t} tone={t} appearance={appearance}>
        {t}
      </Badge>
    ))}
  </div>
);

function LiveProgress() {
  const [value, setValue] = React.useState(40);
  return (
    <div className="flex max-w-sm items-center gap-3">
      <Progress value={value} aria-label="Yükleme" className="flex-1" />
      <Button size="xs" variant="outline" onClick={() => setValue((v) => (v >= 100 ? 0 : v + 20))}>
        +20
      </Button>
    </div>
  );
}

export const aspectRatio: WebCaseSet<"aspect-ratio"> = {
  Wide: () => (
    <AspectRatio ratio={16 / 9} className="flex max-w-sm items-center justify-center rounded-lg bg-surface-3 text-caption text-on-surface-subtle">
      16 / 9
    </AspectRatio>
  ),
  Square: () => (
    <div className="w-40">
      <AspectRatio ratio={1} className="flex items-center justify-center rounded-lg bg-surface-3 text-caption text-on-surface-subtle">
        1 / 1
      </AspectRatio>
    </div>
  ),
};

export const avatar: WebCaseSet<"avatar"> = {
  Sizes: () => (
    <div className="flex items-center gap-3">
      {(["sm", "md", "lg", "xl"] as const).map((s) => (
        <Avatar key={s} size={s}>
          <AvatarFallback>ŞY</AvatarFallback>
        </Avatar>
      ))}
    </div>
  ),
  Fallback: () => (
    <div className="flex items-center gap-2">
      <Avatar>
        <AvatarFallback>ÇI</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>ÖŞ</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>İG</AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const badge: WebCaseSet<"badge"> = { Soft: tones("soft"), Solid: tones("solid"), Outline: tones("outline") };

export const button: WebCaseSet<"button"> = {
  Variants: () => (
    <div className="flex flex-wrap gap-2">
      {VARIANTS.map((v) => (
        <Button key={v} variant={v}>
          {v}
        </Button>
      ))}
    </div>
  ),
  Sizes: () => (
    <div className="flex flex-wrap items-center gap-2">
      {(["xs", "sm", "md", "lg"] as const).map((s) => (
        <Button key={s} size={s}>
          {s}
        </Button>
      ))}
    </div>
  ),
  Icon: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button>
        <PlusIcon />
        Ekle
      </Button>
      <Button variant="destructive">
        <Trash2Icon />
        Sil
      </Button>
      {(["icon-sm", "icon", "icon-lg"] as const).map((s) => (
        <Button key={s} size={s} variant="outline" aria-label={`Ekle ${s}`}>
          <PlusIcon />
        </Button>
      ))}
    </div>
  ),
  States: () => (
    <div className="flex flex-wrap gap-2">
      <Button loading>Gönderiliyor</Button>
      <Button disabled>Pasif</Button>
      <Button variant="outline" disabled>
        Pasif
      </Button>
    </div>
  ),
  AsLink: () => (
    <Button asChild variant="outline">
      <a href="#belgeler">Belgeler</a>
    </Button>
  ),
};

export const kbd: WebCaseSet<"kbd"> = {
  Keys: () => (
    <div className="flex gap-2">
      <Kbd>⌘</Kbd>
      <Kbd>Ctrl</Kbd>
      <Kbd>Enter</Kbd>
      <Kbd>Esc</Kbd>
    </div>
  ),
  Shortcut: () => (
    <p className="text-body-md text-on-surface">
      Arama: <Kbd>⌘</Kbd> + <Kbd>K</Kbd>
    </p>
  ),
};

export const progress: WebCaseSet<"progress"> = {
  Values: () => (
    <div className="flex max-w-sm flex-col gap-3">
      {[0, 40, 100].map((v) => (
        <Progress key={v} value={v} aria-label={`İlerleme %${v}`} />
      ))}
    </div>
  ),
  Live: () => <LiveProgress />,
};

export const separator: WebCaseSet<"separator"> = {
  Horizontal: () => (
    <div className="flex w-72 flex-col gap-3 text-body-md">
      <p>Sipariş 1042</p>
      <Separator />
      <p>Kargoda</p>
    </div>
  ),
  Vertical: () => (
    <div className="flex h-5 items-center gap-3 text-body-md">
      <span>Ayrıntı</span>
      <Separator orientation="vertical" />
      <span>Kargo</span>
      <Separator orientation="vertical" decorative={false} />
      <span>Fatura</span>
    </div>
  ),
};

export const skeleton: WebCaseSet<"skeleton"> = {
  Lines: () => (
    <div className="flex max-w-sm flex-col gap-2">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/2" />
    </div>
  ),
  Card: () => (
    <div className="flex max-w-sm items-center gap-3">
      <Skeleton className="size-control-md rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  ),
};

export const spinner: WebCaseSet<"spinner"> = {
  Default: () => <Spinner />,
  Button: () => <Button loading>Kaydediliyor</Button>,
};
