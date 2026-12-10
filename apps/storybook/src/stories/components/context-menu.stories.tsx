import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Components/Context menu" } satisfies Meta;
export default meta;

export const ContextMenuStory: StoryObj = {
  name: "Context menu",
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-72 items-center justify-center rounded-md border border-dashed border-line text-body-md text-on-surface-subtle">
        Siparişe sağ tıklayın
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuLabel>Sipariş 1042</ContextMenuLabel>
        <ContextMenuItem>
          Ayrıntıları aç
          <ContextMenuShortcut>↵</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuCheckboxItem checked>Kargoya hazır</ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Siparişi iptal et</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  play: async ({ canvasElement }) => {
    const area = within(canvasElement).getByText("Siparişe sağ tıklayın");
    // kit-allow: user-event key syntax, not a class
    await userEvent.pointer({ keys: "[MouseRight]", target: area });
    await waitFor(async () => expect(await screen.findByRole("menuitem", { name: /Ayrıntıları aç/ })).toBeVisible());
    await expect(screen.getByRole("menuitemcheckbox", { name: "Kargoya hazır" })).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{Escape}");
  },
};
