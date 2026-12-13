import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Combobox" } satisfies Meta;

export const Overview = overview("combobox");
export const Default = story("combobox", "Default", {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("combobox"));
    await userEvent.type(await screen.findByPlaceholderText("Şehir ara…"), "çan");
    await expect(screen.getByRole("option", { name: "Çanakkale" })).toBeVisible();
    await expect(screen.queryByRole("option", { name: "Ankara" })).toBeNull();
    await userEvent.click(screen.getByRole("option", { name: "Çanakkale" }));
    await expect(c.getByRole("combobox")).toHaveTextContent("Çanakkale");
  },
});
export const Invalid = story("combobox", "Invalid");
export const Disabled = story("combobox", "Disabled");
