import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Calendar" } satisfies Meta;

export const Overview = overview("calendar");
export const Single = story("calendar", "Single", {
  play: async ({ canvasElement }) => {
    const day = within(canvasElement).getByRole("button", { name: /12 Aralık 2026/ });
    await userEvent.click(day);
    await expect(day.parentElement).toHaveAttribute("aria-selected", "true");
  },
});
export const Range = story("calendar", "Range");
export const Limited = story("calendar", "Limited");
