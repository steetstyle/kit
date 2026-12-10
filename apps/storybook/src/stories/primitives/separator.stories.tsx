import { Separator } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const meta = { title: "Primitives/Separator" } satisfies Meta;
export default meta;

export const SeparatorStory: StoryObj = {
  name: "Separator",
  render: () => (
    <div className="flex w-72 flex-col gap-3 text-body-md">
      <p>Sipariş 1042</p>
      <Separator />
      <div className="flex h-5 items-center gap-3">
        <span>Ayrıntı</span>
        <Separator orientation="vertical" />
        <span>Kargo</span>
        <Separator orientation="vertical" decorative={false} />
        <span>Fatura</span>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const seps = within(canvasElement).getAllByRole("separator", {
      hidden: true,
    });
    await expect(seps.length).toBeGreaterThan(0);
    await expect(within(canvasElement).getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  },
};
