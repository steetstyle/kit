import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Accordion" } satisfies Meta;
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
