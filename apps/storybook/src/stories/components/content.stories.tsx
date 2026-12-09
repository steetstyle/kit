import {
  AspectRatio,
  Avatar,
  AvatarFallback,
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  ScrollArea,
  ScrollBar,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronRightIcon, PackageIcon, ShoppingBagIcon } from "lucide-react";
import { expect, within } from "storybook/test";

const meta = { title: "Components/Content" } satisfies Meta;
export default meta;

export const ItemStory: StoryObj = {
  name: "Item",
  render: () => (
    <div className="flex max-w-lg flex-col gap-3">
      {(["default", "outline", "muted"] as const).map((variant) => (
        <Item key={variant} variant={variant}>
          <ItemMedia>
            <Avatar>
              <AvatarFallback>ŞY</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Şule Yılmaz ({variant})</ItemTitle>
            <ItemDescription>3 sipariş · son sipariş 12 Ekim, İzmir</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="outline">
              Mesaj gönder
            </Button>
          </ItemActions>
        </Item>
      ))}
      <Item variant="outline" size="sm" asChild>
        <a href="/siparisler/1042">
          <ItemMedia>
            <PackageIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Sipariş no. 1042 kargoya verildi</ItemTitle>
          </ItemContent>
          <ChevronRightIcon aria-hidden className="size-icon-md text-on-surface-subtle" />
        </a>
      </Item>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("link", { name: /Sipariş no. 1042/ })).toHaveAttribute("href", "/siparisler/1042");
  },
};

export const EmptyStory: StoryObj = {
  name: "Empty",
  render: () => (
    <Empty className="max-w-lg border border-dashed border-line">
      <EmptyHeader>
        <EmptyMedia>
          <ShoppingBagIcon />
        </EmptyMedia>
        <EmptyTitle>Henüz sipariş yok</EmptyTitle>
        <EmptyDescription>İlk siparişiniz geldiğinde burada görünür. Mağaza bağlantınızı paylaşarak başlayabilirsiniz.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Bağlantıyı kopyala</Button>
      </EmptyContent>
    </Empty>
  ),
};

export const AspectRatioStory: StoryObj = {
  name: "Aspect ratio",
  render: () => (
    <div className="grid max-w-lg grid-cols-2 gap-4">
      <AspectRatio ratio={16 / 9} className="flex items-center justify-center rounded-lg bg-surface-3 text-caption text-on-surface-subtle">
        16 / 9
      </AspectRatio>
      <AspectRatio ratio={1} className="flex items-center justify-center rounded-lg bg-surface-3 text-caption text-on-surface-subtle">
        1 / 1
      </AspectRatio>
    </div>
  ),
};

const CITIES = ["Adana", "Ankara", "Antalya", "Bursa", "Çanakkale", "Çorum", "Diyarbakır", "Edirne", "Erzurum", "Eskişehir", "Gaziantep", "Iğdır", "Isparta", "İstanbul", "İzmir", "Kars", "Muğla", "Şanlıurfa", "Şırnak", "Uşak"];

export const ScrollAreaStory: StoryObj = {
  name: "Scroll area",
  render: () => (
    <div className="flex flex-col gap-4">
      <ScrollArea className="h-64 w-48 rounded-md border border-line">
        <div className="flex flex-col p-4">
          {CITIES.map((c) => (
            <div key={c} className="border-b border-line py-2 text-body-md text-on-surface last:border-b-0">
              {c}
            </div>
          ))}
        </div>
      </ScrollArea>
      <ScrollArea className="w-96 rounded-md border border-line whitespace-nowrap">
        <div className="flex gap-3 p-4">
          {CITIES.map((c) => (
            <div key={c} className="shrink-0 rounded-md bg-surface-3 px-3 py-2 text-label text-on-surface">
              {c}
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  ),
};
