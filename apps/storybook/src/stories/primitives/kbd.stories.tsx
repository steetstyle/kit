import { Kbd } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const meta = { title: "Primitives/Kbd" } satisfies Meta;
export default meta;

export const KbdStory: StoryObj = {
  name: "Overview",
  render: () => (
    <p className="text-body-md text-on-surface">
      Komut paletini açmak için <Kbd>⌘</Kbd> + <Kbd>K</Kbd>, kenar çubuğu için <Kbd>Ctrl</Kbd> + <Kbd>B</Kbd> tuşlarına basın.
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("K").tagName).toBe("KBD");
  },
};
