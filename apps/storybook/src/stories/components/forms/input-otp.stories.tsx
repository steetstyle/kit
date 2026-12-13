import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Input OTP" } satisfies Meta;

export const Overview = overview("input-otp");
export const Digits = story("input-otp", "Digits", {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox");
    await userEvent.type(input, "12ab34");
    await expect(input).toHaveValue("1234");
  },
});
export const Invalid = story("input-otp", "Invalid");
export const Disabled = story("input-otp", "Disabled");
