import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Navigation/Tabs" } satisfies Meta;

export const Overview = overview("tabs");
export const Pill = story("tabs", "Pill", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Siparişler" })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tab", { name: "İadeler" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("tab", { name: "Müşteriler" }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("318 kayıtlı müşteri");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("tab", { name: "Siparişler" })).toHaveFocus();
  },
});
export const Line = story("tabs", "Line", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const active = canvas.getByRole("tab", { name: "Siparişler" });
    await expect(getComputedStyle(active).borderBottomWidth).toBe("2px");
    // kit-allow: computed value of border-transparent
    await expect(getComputedStyle(canvas.getByRole("tab", { name: "Müşteriler" })).borderBottomColor).toBe("rgba(0, 0, 0, 0)");
    await userEvent.click(canvas.getByRole("tab", { name: "Müşteriler" }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("318 kayıtlı müşteri");
  },
});
