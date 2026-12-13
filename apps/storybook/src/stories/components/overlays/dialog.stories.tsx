import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Dialog" } satisfies Meta;

export const Overview = overview("dialog");
export const Confirm = story("dialog", "Confirm", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Siparişi iptal et" }));
    const dialog = await screen.findByRole("dialog");
    await expect(dialog).toHaveAccessibleName("Sipariş iptal edilsin mi?");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});
export const Form = story("dialog", "Form", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Adresi düzenle" }));
    const dialog = await screen.findByRole("dialog", { name: "Teslimat adresi" });
    await userEvent.clear(within(dialog).getByLabelText("Şehir"));
    await userEvent.type(within(dialog).getByLabelText("Şehir"), "Muğla");
    await userEvent.click(within(dialog).getByRole("button", { name: "Kaydet" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});
