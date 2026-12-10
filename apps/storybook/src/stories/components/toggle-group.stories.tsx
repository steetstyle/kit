import { Toggle, ToggleGroup, ToggleGroupItem } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Toggle group" } satisfies Meta;
export default meta;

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
