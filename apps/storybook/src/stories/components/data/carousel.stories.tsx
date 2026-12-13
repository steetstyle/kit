import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Data/Carousel" } satisfies Meta;

export const Overview = overview("carousel");
export const Basic = story("carousel", "Basic", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const prev = canvas.getByRole("button", { name: "Previous slide" });
    await expect(prev).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Next slide" }));
    await expect(prev).toBeEnabled();
  },
});
