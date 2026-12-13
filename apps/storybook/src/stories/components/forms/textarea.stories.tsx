import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Textarea" } satisfies Meta;

export const Overview = overview("textarea");
export const Default = story("textarea", "Default", {
  play: async ({ canvasElement }) => {
    const note = within(canvasElement).getByRole("textbox", { name: "Not" });
    await userEvent.type(note, "Zile basmayın");
    await expect(note).toHaveValue("Zile basmayın");
  },
});
export const Disabled = story("textarea", "Disabled");
