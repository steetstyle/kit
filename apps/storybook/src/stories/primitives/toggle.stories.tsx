import { Toggle } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Primitives/Toggle" } satisfies Meta;
export default meta;

export const ToggleStory: StoryObj = {
  name: "Overview",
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
    const bold = within(canvasElement).getByRole("button", {
      name: "Kalın default md",
    });
    await expect(bold).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(bold);
    await expect(bold).toHaveAttribute("aria-pressed", "true");
  },
};
