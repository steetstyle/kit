import { Button, ButtonGroup } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronDownIcon } from "lucide-react";
import { expect, within } from "storybook/test";

const meta = { title: "Components/Button group" } satisfies Meta;
export default meta;

export const ButtonGroupStory: StoryObj = {
  name: "Button group",
  render: () => (
    <div className="flex flex-col gap-4">
      <ButtonGroup aria-label="Sipariş işlemleri">
        <Button variant="outline">Arşivle</Button>
        <Button variant="outline">Yazdır</Button>
        <Button variant="outline" size="icon" aria-label="Diğer işlemler">
          <ChevronDownIcon />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Görünüm">
        <Button variant="secondary">Liste</Button>
        <Button variant="secondary">Kart</Button>
      </ButtonGroup>
      <ButtonGroup orientation="vertical" aria-label="Yakınlaştırma">
        <Button variant="outline">Yakınlaştır</Button>
        <Button variant="outline">Uzaklaştır</Button>
      </ButtonGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("group", { name: "Sipariş işlemleri" })).toBeInTheDocument();
  },
};
