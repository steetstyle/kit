import { Label, Slider } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Primitives/Slider" } satisfies Meta;
export default meta;

export const SliderStory: StoryObj = {
  name: "Overview",
  render: () => (
    <div className="flex max-w-sm flex-col gap-stack-form">
      <div className="flex flex-col gap-2">
        <Label id="ses">Ses düzeyi</Label>
        <Slider defaultValue={[40]} aria-labelledby="ses" />
      </div>
      <div className="flex flex-col gap-2">
        <Label id="fiyat">Fiyat aralığı (₺)</Label>
        <Slider defaultValue={[250, 750]} max={1000} step={50} aria-labelledby="fiyat" />
      </div>
      <div className="flex flex-col gap-2">
        <Label id="pasif">Pasif</Label>
        <Slider defaultValue={[60]} disabled aria-labelledby="pasif" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [volume] = within(canvasElement).getAllByRole("slider");
    await expect(volume).toHaveAttribute("aria-valuenow", "40");
    volume.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(volume).toHaveAttribute("aria-valuenow", "41");
  },
};
