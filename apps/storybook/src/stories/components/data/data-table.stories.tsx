import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Data/Data table" } satisfies Meta;

export const Overview = overview("data-table");
export const Sortable = story("data-table", "Sortable", {
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Siparişler" });
    const rows = () => within(table).getAllByRole("row").slice(1);
    await expect(rows()).toHaveLength(3);
    await userEvent.click(within(table).getByRole("button", { name: "Müşteri" }));
    await expect(within(table).getByRole("columnheader", { name: "Müşteri" })).toHaveAttribute("aria-sort", "ascending");
    await expect(rows()[0]).toHaveTextContent("Çağla Işık");
    await userEvent.click(within(canvasElement).getAllByRole("button", { name: "Next" })[0]);
    await expect(rows()).toHaveLength(2);
  },
});
export const Empty = story("data-table", "Empty", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Henüz sipariş yok.")).toBeVisible();
  },
});
