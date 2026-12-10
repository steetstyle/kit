import { Button, Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, within } from "storybook/test";

const meta = { title: "Components/Drawer" } satisfies Meta;
export default meta;

export const DrawerStory: StoryObj = {
  name: "Overview",
  render: () => (
    <div className="flex gap-2">
      {(["bottom", "right", "left", "top"] as const).map((direction) => (
        <Drawer key={direction} direction={direction}>
          <DrawerTrigger asChild>
            <Button variant="outline">{direction}</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Sepetim</DrawerTitle>
              <DrawerDescription>2 ürün · 1.249,90 ₺</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <Button>Ödemeye geç</Button>
              <DrawerClose asChild>
                <Button variant="outline">Alışverişe devam et</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "bottom" }));
    const dialog = await screen.findByRole("dialog");
    await expect(within(dialog).getByText("Sepetim")).toBeVisible();
    await userEvent.click(within(dialog).getByRole("button", { name: "Alışverişe devam et" }));
  },
};
