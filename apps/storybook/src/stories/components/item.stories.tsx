import { Avatar, AvatarFallback, Button, Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronRightIcon, PackageIcon } from "lucide-react";
import { expect, within } from "storybook/test";

const meta = { title: "Components/Item" } satisfies Meta;
export default meta;

export const ItemStory: StoryObj = {
  name: "Overview",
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
