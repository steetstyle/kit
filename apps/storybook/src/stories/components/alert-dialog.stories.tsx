import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, within } from "storybook/test";

const meta = { title: "Components/Alert dialog" } satisfies Meta;
export default meta;

export const AlertDialogStory: StoryObj = {
  name: "Alert dialog",
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive-outline">Mağazayı sil</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Mağaza silinsin mi?</AlertDialogTitle>
          <AlertDialogDescription>Ürünler, siparişler ve müşteri kayıtları kalıcı olarak silinir. Bu işlem geri alınamaz.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Vazgeç</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Kalıcı olarak sil</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Mağazayı sil" }));
    const dialog = await screen.findByRole("alertdialog");
    await expect(dialog).toHaveAccessibleName("Mağaza silinsin mi?");
    // The safe choice has focus, so Enter does not delete by accident.
    await expect(screen.getByRole("button", { name: "Vazgeç" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(screen.queryByRole("alertdialog")).toBeNull();
  },
};
