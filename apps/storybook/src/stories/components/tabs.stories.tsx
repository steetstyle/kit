import { Tabs, TabsContent, TabsList, TabsTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Tabs" } satisfies Meta;
export default meta;

export const TabsStory: StoryObj = {
  name: "Overview",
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

export const LineTabs: StoryObj = {
  name: "Line tabs",
  render: () => (
    <Tabs defaultValue="tumu" className="w-96">
      <TabsList variant="line" aria-label="Çıktılar">
        <TabsTrigger value="tumu">Tümü</TabsTrigger>
        <TabsTrigger value="seninkiler">Seninkiler</TabsTrigger>
        <TabsTrigger value="paylasilan" disabled>
          Paylaşılan
        </TabsTrigger>
      </TabsList>
      <TabsContent value="tumu" className="py-3 text-body-md">
        Üç çıktı var.
      </TabsContent>
      <TabsContent value="seninkiler" className="py-3 text-body-md">
        İki çıktı sizin.
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const active = canvas.getByRole("tab", { name: "Tümü" });
    await expect(getComputedStyle(active).borderBottomWidth).toBe("2px");
    // kit-allow: computed value of border-transparent
    await expect(getComputedStyle(canvas.getByRole("tab", { name: "Seninkiler" })).borderBottomColor).toBe("rgba(0, 0, 0, 0)");
    await userEvent.click(canvas.getByRole("tab", { name: "Seninkiler" }));
    await expect(canvas.getByRole("tabpanel")).toHaveTextContent("İki çıktı sizin.");
  },
};
