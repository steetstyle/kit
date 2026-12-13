import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Hover card" } satisfies Meta;

export const Overview = overview("hover-card");
export const Profile = story("hover-card", "Profile", {
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole("link", { name: "@şule.yılmaz" }));
    await waitFor(async () => expect(await screen.findByText(/42 sipariş/)).toBeVisible());
  },
});
