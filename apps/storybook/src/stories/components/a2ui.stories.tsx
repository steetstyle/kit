import { BASIC_CATALOG_ID, type RendererMessage } from "@kit/a2ui/core";
import { A2uiSurface, MessageProcessor } from "@kit/a2ui/web";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Components/A2UI" } satisfies Meta;
export default meta;

const outbox: RendererMessage[] = [];

function Surface({ messages, id }: { messages: unknown[]; id: string }) {
  const processor = React.useMemo(() => {
    const p = new MessageProcessor({ locale: "tr-TR", onMessage: (m) => outbox.push(m), now: () => new Date("2026-12-10T09:30:00Z") });
    p.process(messages);
    return p;
  }, [messages]);
  return <A2uiSurface processor={processor} surfaceId={id} className="max-w-md" />;
}

const tiny =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'%3E%3Crect width='16' height='9' fill='%23ccc'/%3E%3C/svg%3E"; // kit-allow: inline placeholder image data, not a UI colour

const gallery = [
  {
    version: "1.0",
    createSurface: {
      surfaceId: "gallery",
      catalogId: BASIC_CATALOG_ID,
      dataModel: { name: "", note: "", agree: true, size: ["m"], tags: ["kahve"], volume: 40, when: "2026-12-12", items: [{ t: "Çekirdek kahve" }, { t: "Rize çayı" }] },
      components: [
        { id: "root", component: "Column", children: ["h", "cap", "img", "row", "list", "div", "tabs", "name", "note", "agree", "size", "tags", "vol", "when", "modal", "send"] },
        { id: "h", component: "Text", text: "## Bütün A2UI bileşenleri" },
        // kit-allow: Markdown link syntax in sample text, not a class
        { id: "cap", component: "Text", variant: "caption", text: "Metin **Markdown** destekler: _italik_, `kod`, [bağlantı](https://a2ui.org)." },
        { id: "img", component: "Image", url: tiny, description: "Gri yer tutucu görsel", variant: "smallFeature" },
        { id: "row", component: "Row", align: "center", children: ["ic1", "ic2", "ic3"] },
        { id: "ic1", component: "Icon", name: "shoppingCart", "@accessibility": { label: "Sepet" } },
        { id: "ic2", component: "Icon", name: "star" },
        { id: "ic3", component: "Icon", name: { svgPath: "M4 4h16v16H4z" } },
        { id: "list", component: "List", children: { path: "/items", componentId: "li" } },
        { id: "li", component: "Text", text: { "@call": "formatString", args: { value: "Ürün ${@index(offset:1)}: ${t}" } } },
        { id: "div", component: "Divider" },
        { id: "tabs", component: "Tabs", tabs: [{ title: "Ayrıntı", child: "t1" }, { title: "Kargo", child: "t2" }] },
        { id: "t1", component: "Text", text: "Sipariş no. 1042" },
        { id: "t2", component: "Text", text: "İzmir aktarma merkezinde" },
        { id: "name", component: "TextField", label: "Ad soyad", value: { "@path": "/name" }, "@checks": [{ condition: { "@call": "required", args: { value: { "@path": "/name" } } }, message: "Adınızı yazın." }] },
        { id: "note", component: "TextField", label: "Not", variant: "longText", value: { "@path": "/note" } },
        { id: "agree", component: "CheckBox", label: "Koşulları okudum", value: { "@path": "/agree" } },
        { id: "size", component: "ChoicePicker", label: "Boy", options: [{ label: "Küçük", value: "s" }, { label: "Orta", value: "m" }, { label: "Büyük", value: "l" }], value: { "@path": "/size" } },
        { id: "tags", component: "ChoicePicker", label: "İlgi alanları", variant: "multipleSelection", displayStyle: "chips", options: [{ label: "Kahve", value: "kahve" }, { label: "Çay", value: "cay" }], value: { "@path": "/tags" } },
        { id: "vol", component: "Slider", label: "Öğütme", min: 0, max: 100, steps: 10, value: { "@path": "/volume" } },
        { id: "when", component: "DateTimeInput", label: "Teslim günü", enableDate: true, value: { "@path": "/when" } },
        { id: "modal", component: "Modal", trigger: "modal_btn", content: "modal_txt", "@accessibility": { label: "Kargo bilgisi" } },
        { id: "modal_btn", component: "Button", child: "modal_btn_t", action: { event: { name: "noop" } } },
        { id: "modal_btn_t", component: "Text", text: "Kargo bilgisi" },
        { id: "modal_txt", component: "Text", text: "Kargo 2–3 iş günü sürer." },
        {
          id: "send",
          component: "Button",
          variant: "primary",
          child: "send_t",
          "@checks": [{ condition: { "@call": "required", args: { value: { "@path": "/name" } } }, message: "Adınızı yazın." }],
          action: { event: { name: "submit", context: { name: { "@path": "/name" }, size: { "@path": "/size" }, volume: { "@path": "/volume" } } } },
        },
        { id: "send_t", component: "Text", text: "Gönder" },
      ],
    },
  },
];

export const BasicCatalog: StoryObj = {
  name: "Basic catalog",
  render: () => <Surface messages={gallery} id="gallery" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Bütün A2UI bileşenleri" })).toBeVisible();
    await expect(canvas.getByText("Ürün 1: Çekirdek kahve")).toBeVisible();
    await expect(canvas.getByText("Ürün 2: Rize çayı")).toBeVisible();
    await expect(canvas.getByRole("img", { name: "Gri yer tutucu görsel" })).toBeVisible();
    await expect(canvas.getByLabelText("Sepet")).toBeInTheDocument();
    // @checks disable the button until the name is filled; typing writes the data model (two-way binding).
    const send = canvas.getByRole("button", { name: "Gönder" });
    await expect(send).toBeDisabled();
    await userEvent.type(canvas.getByRole("textbox", { name: "Ad soyad" }), "Şule");
    await expect(send).toBeEnabled();
    await userEvent.click(canvas.getByRole("radio", { name: "Büyük" }));
    await userEvent.click(canvas.getByRole("tab", { name: "Kargo" }));
    await expect(canvas.getByText("İzmir aktarma merkezinde")).toBeVisible();
    outbox.length = 0;
    await userEvent.click(send);
    await expect(outbox).toEqual([
      { version: "1.0", action: { name: "submit", surfaceId: "gallery", sourceComponentId: "send", timestamp: "2026-12-10T09:30:00.000Z", context: { name: "Şule", size: ["l"], volume: 40 } } },
    ]);
    await userEvent.click(canvas.getByRole("button", { name: "Kargo bilgisi" }));
    const dialog = await screen.findByRole("dialog", { name: "Kargo bilgisi" });
    await waitFor(() => expect(within(dialog).getByText("Kargo 2–3 iş günü sürer.")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

export const Streaming: StoryObj = {
  name: "Streaming and v0.9.1",
  render: () => (
    <Surface
      id="legacy"
      messages={[
        { version: "v0.9.1", createSurface: { surfaceId: "legacy", catalogId: "https://a2ui.org/specification/v0_9_1/catalogs/basic/catalog.json" } },
        { version: "v0.9.1", updateComponents: { surfaceId: "legacy", components: [{ id: "root", component: "Column", children: ["greet", "later"] }, { id: "greet", component: "Text", text: { path: "/user" } }] } },
        { version: "v0.9.1", updateDataModel: { surfaceId: "legacy", path: "/user", value: "Merhaba İlker" } },
      ]}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Merhaba İlker")).toBeVisible();
    // "later" has not arrived yet: a placeholder holds its place.
    // kit-allow: DOM query selector, not a class
    await expect(canvasElement.querySelector('[data-slot="skeleton"]')).not.toBeNull();
  },
};
