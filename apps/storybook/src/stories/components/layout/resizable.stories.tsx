import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Layout/Resizable" } satisfies Meta;

export const Overview = overview("resizable");
export const Split = story("resizable", "Split", {
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator", {
      name: "Liste genişliği",
    });
    await expect(handle).toBeVisible();
    handle.focus();
    const before = handle.getAttribute("aria-valuenow");
    await userEvent.keyboard("{ArrowRight}");
    await expect(handle.getAttribute("aria-valuenow")).not.toBe(before);
  },
});
export const Nested = story("resizable", "Nested", {
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator", { name: "Not yüksekliği" });
    handle.focus();
    const before = handle.getAttribute("aria-valuenow");
    await userEvent.keyboard("{ArrowDown}");
    await expect(handle.getAttribute("aria-valuenow")).not.toBe(before);
  },
});
