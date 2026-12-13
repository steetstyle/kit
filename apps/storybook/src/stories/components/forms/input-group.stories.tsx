import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Input group" } satisfies Meta;

export const Overview = overview("input-group");
export const Icon = story("input-group", "Icon", {
  play: async ({ canvasElement }) => {
    const search = within(canvasElement).getByRole("textbox", { name: "Sipariş ara" });
    await userEvent.type(search, "Şule");
    await expect(search).toHaveValue("Şule");
  },
});
export const Text = story("input-group", "Text", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("textbox", { name: "Web adresi" })).toHaveValue("çiçekçi");
  },
});
export const Button = story("input-group", "Button");
export const Disabled = story("input-group", "Disabled");
