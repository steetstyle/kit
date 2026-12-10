import { Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, within } from "storybook/test";

const meta = { title: "Components/Dialog" } satisfies Meta;
export default meta;

export const DialogStory: StoryObj = {
  name: "Overview",
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Siparişi iptal et</Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Sipariş iptal edilsin mi?</DialogTitle>
          <DialogDescription>Bu işlem geri alınamaz.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Vazgeç</Button>
          </DialogClose>
          <Button variant="destructive">İptal et</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Siparişi iptal et" }));
    const dialog = await screen.findByRole("dialog");
    await expect(dialog).toHaveAccessibleName("Sipariş iptal edilsin mi?");
    await userEvent.keyboard("{Escape}");
  },
};
