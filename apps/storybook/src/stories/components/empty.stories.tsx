import { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ShoppingBagIcon } from "lucide-react";

const meta = { title: "Components/Empty" } satisfies Meta;
export default meta;

export const EmptyStory: StoryObj = {
  name: "Overview",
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
