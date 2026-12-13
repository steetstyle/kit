import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../cases";

export default { title: "Primitives/Progress" } satisfies Meta;

export const Overview = overview("progress");
export const Values = story("progress", "Values");
export const Live = story("progress", "Live", {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("button", { name: "+20" }));
    await waitFor(() => expect(c.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60"));
  },
});
