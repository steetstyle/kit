import { Button, ButtonGroup, Toggle, ToggleGroup, ToggleGroupItem } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, ChevronDownIcon, ItalicIcon, UnderlineIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Toggles" } satisfies Meta;
export default meta;

export const ToggleStory: StoryObj = {
  name: "Toggle",
  render: () => (
    <div className="flex flex-col gap-4">
      {(["default", "outline"] as const).map((variant) => (
        <div key={variant} className="flex items-center gap-2">
          {(["sm", "md", "lg"] as const).map((size) => (
            <Toggle key={size} variant={variant} size={size} aria-label={`Kalın ${variant} ${size}`}>
              <BoldIcon />
            </Toggle>
          ))}
          <Toggle variant={variant} defaultPressed aria-label={`İtalik ${variant}`}>
            <ItalicIcon />
          </Toggle>
          <Toggle variant={variant}>
            <UnderlineIcon />
            Altı çizili
          </Toggle>
          <Toggle variant={variant} disabled aria-label={`Pasif ${variant}`}>
            <BoldIcon />
          </Toggle>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bold = within(canvasElement).getByRole("button", { name: "Kalın default md" });
    await expect(bold).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(bold);
    await expect(bold).toHaveAttribute("aria-pressed", "true");
  },
};

export const ToggleGroupStory: StoryObj = {
  name: "Toggle group",
  render: () => (
    <div className="flex flex-col gap-4">
      <ToggleGroup type="single" defaultValue="sol" aria-label="Hizalama">
        <ToggleGroupItem value="sol" aria-label="Sola hizala">
          <AlignLeftIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="orta" aria-label="Ortala">
          <AlignCenterIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="sag" aria-label="Sağa hizala">
          <AlignRightIcon />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="multiple" variant="outline" defaultValue={["kalin"]} aria-label="Yazı biçimi">
        <ToggleGroupItem value="kalin" aria-label="Kalın">
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="italik" aria-label="İtalik">
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="alti" aria-label="Altı çizili">
          <UnderlineIcon />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="single" size="sm" disabled aria-label="Pasif grup">
        <ToggleGroupItem value="a">Gün</ToggleGroupItem>
        <ToggleGroupItem value="b">Hafta</ToggleGroupItem>
      </ToggleGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const left = canvas.getByRole("radio", { name: "Sola hizala" });
    const center = canvas.getByRole("radio", { name: "Ortala" });
    await expect(left).toHaveAttribute("aria-checked", "true");
    await userEvent.click(center);
    await expect(center).toHaveAttribute("aria-checked", "true");
    await expect(left).toHaveAttribute("aria-checked", "false");
  },
};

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
