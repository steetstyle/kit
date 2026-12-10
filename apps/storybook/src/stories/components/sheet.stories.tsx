import { Button, Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Components/Sheet" } satisfies Meta;
export default meta;

export const SheetStory: StoryObj = {
  name: "Overview",
  render: () => (
    <div className="flex gap-2">
      {(["right", "left", "top", "bottom"] as const).map((side) => (
        <Sheet key={side}>
          <SheetTrigger asChild>
            <Button variant="outline">{side}</Button>
          </SheetTrigger>
          <SheetContent side={side}>
            <SheetHeader>
              <SheetTitle>Filtreler</SheetTitle>
              <SheetDescription>Siparişleri duruma ve şehre göre süzün.</SheetDescription>
            </SheetHeader>
            <SheetFooter>
              <Button>Uygula</Button>
              <SheetClose asChild>
                <Button variant="outline">Vazgeç</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "right" }));
    const dialog = await screen.findByRole("dialog", { name: "Filtreler" });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(within(dialog).getByRole("button", { name: "Vazgeç" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};
