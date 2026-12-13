import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Feedback/Toast" } satisfies Meta;

export const Overview = overview("toast");
export const Tones = story("toast", "Tones", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Başarılı" }));
    await waitFor(async () => expect(await screen.findByText("Ödeme alındı")).toBeVisible());
  },
});
