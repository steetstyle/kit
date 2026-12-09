import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronsUpDownIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Disclosure" } satisfies Meta;
export default meta;

export const AccordionStory: StoryObj = {
  name: "Accordion",
  render: () => (
    <Accordion type="single" collapsible defaultValue="kargo" className="max-w-lg">
      <AccordionItem value="kargo">
        <AccordionTrigger>Kargo ne kadar sürer?</AccordionTrigger>
        <AccordionContent>İstanbul içi siparişler ertesi gün, diğer şehirler 2–3 iş günü içinde teslim edilir.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="iade">
        <AccordionTrigger>İade nasıl yapılır?</AccordionTrigger>
        <AccordionContent>Ürünü 14 gün içinde ücretsiz iade edebilirsiniz; ödeme 3 iş gününde kartınıza döner.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="fatura" disabled>
        <AccordionTrigger>Kurumsal fatura (yakında)</AccordionTrigger>
        <AccordionContent>—</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const kargo = canvas.getByRole("button", { name: "Kargo ne kadar sürer?" });
    const iade = canvas.getByRole("button", { name: "İade nasıl yapılır?" });
    await expect(kargo).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(iade);
    await expect(iade).toHaveAttribute("aria-expanded", "true");
    await expect(kargo).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByRole("button", { name: "Kurumsal fatura (yakında)" })).toBeDisabled();
  },
};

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
