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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, within } from "storybook/test";

const meta = { title: "Components/Overlays" } satisfies Meta;
export default meta;

export const DialogStory: StoryObj = {
  name: "Dialog",
  render: () => (
    <Dialog>
      <DialogTrigger asChild><Button variant="outline">Siparişi iptal et</Button></DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Sipariş iptal edilsin mi?</DialogTitle>
          <DialogDescription>Bu işlem geri alınamaz.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button variant="ghost">Vazgeç</Button></DialogClose>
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

export const Menu: StoryObj = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="outline">İşlemler</Button></DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>Düzenle</DropdownMenuItem>
        <DropdownMenuItem>Kopyala</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Sil</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const PopoverStory: StoryObj = {
  name: "Popover",
  render: () => (
    <Popover>
      <PopoverTrigger asChild><Button variant="outline">Filtre</Button></PopoverTrigger>
      <PopoverContent><p className="text-body-md">Tarih ve durum filtreleri burada.</p></PopoverContent>
    </Popover>
  ),
};

export const TooltipStory: StoryObj = {
  name: "Tooltip",
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild><Button variant="ghost">Üzerine gelin</Button></TooltipTrigger>
      <TooltipContent>Kısa ipucu</TooltipContent>
    </Tooltip>
  ),
};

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
