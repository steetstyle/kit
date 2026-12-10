import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Components/Dropdown menu" } satisfies Meta;
export default meta;

export const Menu: StoryObj = {
  name: "Overview",
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">İşlemler</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>Düzenle</DropdownMenuItem>
        <DropdownMenuItem>Kopyala</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Sil</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
