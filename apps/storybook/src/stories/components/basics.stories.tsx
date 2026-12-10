import {
  Button,
  Kbd,
  Separator,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Components/Basics" } satisfies Meta;
export default meta;

export const TabsStory: StoryObj = {
  name: "Tabs",
  render: () => (
    <Tabs defaultValue="siparisler" className="w-96">
      <TabsList>
        <TabsTrigger value="siparisler">Siparişler</TabsTrigger>
        <TabsTrigger value="musteriler">Müşteriler</TabsTrigger>
        <TabsTrigger value="iadeler" disabled>
          İadeler
        </TabsTrigger>
      </TabsList>
      <TabsContent value="siparisler" className="py-3 text-body-md">
        42 açık sipariş var.
      </TabsContent>
      <TabsContent value="musteriler" className="py-3 text-body-md">
        318 kayıtlı müşteri var.
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("tab", { name: "Siparişler" })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tab", { name: "İadeler" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("tab", { name: "Müşteriler" }));
    await expect(canvas.getByRole("tab", { name: "Müşteriler" })).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("318 kayıtlı müşteri");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("tab", { name: "Siparişler" })).toHaveFocus();
  },
};

export const SheetStory: StoryObj = {
  name: "Sheet",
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

export const KbdStory: StoryObj = {
  name: "Kbd",
  render: () => (
    <p className="text-body-md text-on-surface">
      Komut paletini açmak için <Kbd>⌘</Kbd> + <Kbd>K</Kbd>, kenar çubuğu için <Kbd>Ctrl</Kbd> + <Kbd>B</Kbd> tuşlarına basın.
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("K").tagName).toBe("KBD");
  },
};

export const SeparatorStory: StoryObj = {
  name: "Separator",
  render: () => (
    <div className="flex w-72 flex-col gap-3 text-body-md">
      <p>Sipariş 1042</p>
      <Separator />
      <div className="flex h-5 items-center gap-3">
        <span>Ayrıntı</span>
        <Separator orientation="vertical" />
        <span>Kargo</span>
        <Separator orientation="vertical" decorative={false} />
        <span>Fatura</span>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const seps = within(canvasElement).getAllByRole("separator", { hidden: true });
    await expect(seps.length).toBeGreaterThan(0);
    await expect(within(canvasElement).getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  },
};
