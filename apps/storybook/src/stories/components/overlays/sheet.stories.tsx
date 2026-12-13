import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Sheet" } satisfies Meta;

export const Overview = overview("sheet");
export const Right = story("sheet", "Right", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Filtreler" }));
    const dialog = await screen.findByRole("dialog", { name: "Filtreler" });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(within(dialog).getByRole("button", { name: "Vazgeç" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});
export const Bottom = story("sheet", "Bottom");
