import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronsUpDownIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Collapsible" } satisfies Meta;
export default meta;

export const CollapsibleStory: StoryObj = {
  name: "Collapsible",
  render: () => (
    <Collapsible className="flex max-w-sm flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <span className="text-label text-on-surface">3 ürün sepette</span>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Ürünleri göster">
            <ChevronsUpDownIcon />
          </Button>
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border border-line px-4 py-2 text-body-md text-on-surface">Çay demliği</div>
      <CollapsibleContent className="flex flex-col gap-2">
        <div className="rounded-md border border-line px-4 py-2 text-body-md text-on-surface">Türk kahvesi fincanı</div>
        <div className="rounded-md border border-line px-4 py-2 text-body-md text-on-surface">Lokum kutusu</div>
      </CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Lokum kutusu")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Ürünleri göster" }));
    await expect(canvas.getByText("Lokum kutusu")).toBeVisible();
  },
};
