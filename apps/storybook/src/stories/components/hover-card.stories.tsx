import { Avatar, AvatarFallback, HoverCard, HoverCardContent, HoverCardTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Components/Hover card" } satisfies Meta;
export default meta;

export const HoverCardStory: StoryObj = {
  name: "Hover card",
  render: () => (
    <div className="flex h-40 items-start">
      <HoverCard openDelay={0} closeDelay={0}>
        <HoverCardTrigger asChild>
          <a href="#sule" className="text-label text-on-surface-brand underline">
            @şule.yılmaz
          </a>
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex gap-3">
            <Avatar>
              <AvatarFallback>ŞY</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <p className="text-label font-medium">Şule Yılmaz</p>
              <p className="text-body-md text-on-surface-subtle">İzmir · 42 sipariş · 2023'ten beri müşteri</p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole("link", { name: "@şule.yılmaz" }));
    await waitFor(async () => expect(await screen.findByText(/42 sipariş/)).toBeVisible());
  },
};
