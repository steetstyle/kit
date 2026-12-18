import { BASIC_CATALOG_ID, KIT_COMPONENTS, type RendererMessage } from "@kit/a2ui/core";
import { A2uiSurface, MessageProcessor, useA2ui } from "@kit/a2ui/web";
import { toast } from "@kit/ui";
import { A2uiDecisionsDemo, A2uiDemoApp, A2uiDemoAppPanel, a2uiSurfaces, A2UI_CASES, type A2uiCase } from "@kit/examples/web";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

// Every story runs inside the demo app, so app functions (showToast, openSidebar…) have something to act on.
const meta = {
  title: "Patterns/A2UI",
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <A2uiDemoApp>
        <Story />
      </A2uiDemoApp>
    ),
  ],
} satisfies Meta;
export default meta;

const outbox: RendererMessage[] = [];

function Surface({ messages, id, className = "max-w-md" }: { messages: unknown[]; id: string; className?: string }) {
  const { connect } = useA2ui();
  const processor = React.useMemo(() => {
    const p = new MessageProcessor({ locale: "tr-TR", onMessage: (m) => outbox.push(m), now: () => new Date("2026-12-10T09:30:00Z") });
    connect(p);
    p.process(messages);
    return p;
  }, [messages, connect]);
  React.useEffect(() => connect(processor), [processor, connect]);
  return <A2uiSurface processor={processor} surfaceId={id} className={className} />;
}

/** A case of the Kit catalog: its surfaces one under another; Accessibility also lists what went back to the agent. */
function KitCase({ name }: { name: A2uiCase }) {
  return name === "Decisions" ? <A2uiDecisionsDemo /> : <SurfaceCase name={name} />;
}

function SurfaceCase({ name }: { name: A2uiCase }) {
  const [errors, setErrors] = React.useState<string[]>([]);
  const { connect } = useA2ui();
  const surfaces = React.useMemo(() => {
    const found: string[] = [];
    const list = a2uiSurfaces(name).map(([id, messages]) => {
      const p = new MessageProcessor({ locale: "tr-TR", onMessage: (m) => ("error" in m ? found.push(m.error.message) : outbox.push(m)) });
      connect(p);
      p.process(messages);
      return { id, p };
    });
    queueMicrotask(() => setErrors(found));
    return list;
  }, [name, connect]);
  React.useEffect(() => {
    const off = surfaces.map(({ p }) => connect(p));
    return () => off.forEach((f) => f());
  }, [surfaces, connect]);
  return (
    <div className="flex max-w-2xl flex-col gap-10">
      {surfaces.map(({ id, p }) => (
        <section key={id} aria-label={id} className="flex flex-col gap-3">
          {name === "Patterns" ? <h2 className="text-label text-on-surface-subtle">{id.replace("pattern-", "")}</h2> : null}
          {name === "Catalog" ? (
            <div className="flex flex-col gap-0.5">
              <h2 className="text-label text-on-surface">{id.replace("kit-", "")}</h2>
              <p className="text-caption text-on-surface-subtle">{KIT_COMPONENTS[id.replace("kit-", "")]?.description}</p>
            </div>
          ) : null}
          <A2uiSurface processor={p} surfaceId={id} />
        </section>
      ))}
      {name === "App" ? <A2uiDemoAppPanel /> : null}
      {name === "Accessibility" ? (
        <section aria-label="Ajana dönen hatalar" className="flex flex-col gap-2 rounded-lg border border-line p-4">
          <h2 className="text-label text-on-surface">Ajana dönen hatalar</h2>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-body-md text-on-surface">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

export const Overview: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-16">
      {A2UI_CASES.filter((c) => c !== "Accessibility").map((c) => (
        <KitCase key={c} name={c} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Sipariş özeti" })).toBeVisible();
    await expect(canvas.getByRole("switch", { name: "Bildirimler" })).toBeChecked();
    // The chart and the dashboard pattern both draw it: once in Components, once in Patterns.
    await expect(canvas.getAllByRole("img", { name: "Aylık satış ve iade" })).toHaveLength(2);
    await expect(canvas.getAllByRole("button", { name: "Kaydet" }).length).toBeGreaterThan(0);
  },
};

export const Foundations: StoryObj = {
  render: () => <KitCase name="Foundations" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Heading styles are headings for screen readers; body styles are not.
    await expect(canvas.getByRole("heading", { name: "Sipariş özeti", level: 3 })).toHaveClass("text-heading-lg");
    await expect(canvas.queryByRole("heading", { name: /Kargo İzmir/ })).toBeNull();
    // A tone that is not readable on a fill falls back to the default tone.
    const box = (fill: string) => canvasElement.querySelector(`.bg-${fill}-subtle`) as HTMLElement;
    await expect(within(box("brand")).getByText("İade").closest(".text-on-surface-negative")).toBeNull();
    await expect(within(box("negative")).getByText("İade").closest(".text-on-surface-negative")).not.toBeNull();
    await expect(canvas.getByRole("group", { name: "Aralık xl" })).toHaveClass("gap-6");
  },
};

export const Primitives: StoryObj = {
  render: () => <KitCase name="Primitives" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("img", { name: "Çağla Öztürk" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Ayarlar" })).toBeVisible();
    await expect(canvas.getByRole("img", { name: "Favori" })).toBeVisible();
    await expect(canvas.getByRole("progressbar", { name: "Yükleme" })).toHaveAttribute("aria-valuetext", "%64");
    await expect(canvas.getByRole("status", { name: "Siparişler yükleniyor" })).toBeInTheDocument();
    const notify = canvas.getByRole("switch", { name: "Bildirimler" });
    await expect(notify).toHaveAccessibleDescription("Sipariş durumu değişince haber ver.");
    await userEvent.click(notify);
    await expect(notify).not.toBeChecked();
    await expect(canvas.getByRole("combobox", { name: "Şehir" })).toHaveTextContent("İzmir");
    outbox.length = 0;
    await userEvent.click(canvas.getByRole("button", { name: "Ekle" }));
    await expect(outbox.at(-1)).toMatchObject({ action: { name: "bt_add", surfaceId: "primitives" } });
  },
};

export const Components: StoryObj = {
  render: () => <KitCase name="Components" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent("Adres eksik");
    const second = canvas.getByRole("button", { name: "Kargo ücreti ne kadar?" });
    await expect(second).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(second);
    await expect(canvas.getByText("₺500 üzeri siparişlerde kargo ücretsiz.")).toBeVisible();
    outbox.length = 0;
    await userEvent.click(canvas.getByRole("button", { name: /Seramik kupa/ }));
    await expect(outbox.at(-1)).toMatchObject({ action: { name: "open_order", context: { id: "1042" } } });
    await expect(canvas.getByRole("heading", { name: "Sonuç bulunamadı" })).toBeVisible();
    await expect(canvas.getByText("Toplam").nextElementSibling).toHaveTextContent("₺1.249,90");
    // Charts have a name, and their numbers are a table for screen readers.
    await expect(canvas.getByRole("img", { name: "Kanallara göre satış" })).toBeVisible();
    const data = canvas.getByRole("table", { name: "Satış eğilimi" });
    await expect(within(data).getByRole("rowheader", { name: "Aralık" })).toBeInTheDocument();
    const table = canvas.getAllByRole("table", { name: "Aylık satış ve iade" }).find((t) => !t.classList.contains("sr-only")) as HTMLElement;
    await expect(within(table).getAllByRole("row").length).toBeGreaterThan(1);
  },
};

/** Every catalog component, from its spec's example (core/kit-components.ts): a new spec shows up here by itself. */
export const Catalog: StoryObj = {
  render: () => <KitCase name="Catalog" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    for (const name of Object.keys(KIT_COMPONENTS)) await expect(canvas.getByRole("heading", { name, level: 2 })).toBeInTheDocument();
    // Primitives
    await expect(canvas.getByText("Ctrl")).toBeVisible();
    const bell = canvas.getByRole("button", { name: "Bildirim al" });
    await expect(bell).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(bell);
    await expect(bell).toHaveAttribute("aria-pressed", "false");
    await expect(within(canvas.getByRole("group", { name: "Sipariş" })).getAllByRole("button")).toHaveLength(3);
    await expect(canvas.getByRole("textbox", { name: "Fiyat (₺, KDV dahil)" })).toHaveValue("249,90");
    await expect(canvas.getByRole("textbox", { name: "Doğrulama kodu" })).toBeInTheDocument();
    // Days say their full date in the surface's language, and which one is chosen.
    await expect(canvas.getByRole("button", { name: "18 Aralık 2026 Cuma, seçili" })).toBeVisible();
    await expect(canvas.getByRole("img", { name: "Mavi zemin üzerinde turuncu bir daire" })).toBeVisible();
    // Navigation
    const crumbs = canvas.getByRole("navigation", { name: "Sayfa yolu" });
    await expect(within(crumbs).getByText("SIP-1042")).toHaveAttribute("aria-current", "page");
    outbox.length = 0;
    await userEvent.click(within(crumbs).getByRole("link", { name: "Siparişler" }));
    await expect(outbox.at(-1)).toMatchObject({ action: { name: "go", context: { to: "orders" } } });
    const pages = canvas.getByRole("navigation", { name: "Sayfalar" });
    await expect(within(pages).getByRole("link", { name: "Sayfa 2" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(within(pages).getByRole("link", { name: "Sayfa 3" }));
    await expect(within(pages).getByRole("link", { name: "Sayfa 3" })).toHaveAttribute("aria-current", "page");
    // Disclosure
    const more = canvas.getByRole("button", { name: "3 ürün daha" });
    await expect(more).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(more);
    await expect(canvas.getByText(/Keten örtü, Bambu tabak/)).toBeVisible();
    // Overlays draw their own trigger, so focus and expanded state are right.
    await userEvent.click(canvas.getByRole("button", { name: "Sipariş işlemleri" }));
    outbox.length = 0;
    await userEvent.click(await body.findByRole("menuitem", { name: "Faturayı indir" }));
    await expect(outbox.at(-1)).toMatchObject({ action: { name: "invoice" } });
    await userEvent.click(await canvas.findByRole("button", { name: "Siparişi iptal et" }));
    const confirm = await body.findByRole("alertdialog", { name: "Sipariş iptal edilsin mi?" });
    await expect(confirm).toHaveAccessibleDescription("Ödemeniz 3 iş günü içinde iade edilir.");
    outbox.length = 0;
    await userEvent.click(within(confirm).getByRole("button", { name: "İptal et" }));
    await expect(outbox.at(-1)).toMatchObject({ action: { name: "cancel_order" } });
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull());
    await userEvent.click(await canvas.findByRole("button", { name: "Kargo bilgisi" }));
    await expect(await body.findByRole("dialog", { name: "Kargo bilgisi" })).toHaveTextContent("aynı gün kargoda");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(await canvas.findByRole("button", { name: "Favorilere ekle" })).toBeVisible();
    // Data
    await expect(canvas.getByRole("heading", { name: "Satın alma adımları" })).toBeVisible();
    await expect(canvas.getByRole("img", { name: "Satış ve hedef" })).toBeVisible();
    await expect(canvas.getByRole("img", { name: "Haftalık ziyaret artıyor" })).toBeVisible();
  },
};

/** Every Chart kind and option; each chart is one named image with its numbers in a hidden table. */
export const Charts: StoryObj = {
  render: () => <KitCase name="Charts" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const title of [
      "Sütun: satış ve iade",
      "Yatay çubuk: yığılmış",
      "Çizgi: satış ve hedef",
      "Alan: yığılmış",
      "Karma: sütun, çizgi ve hedef çizgisi",
      "Pasta: satış kanalları",
      "Halka: satış kanalları",
      "Radar: destek ekipleri",
      "Saçılım: sepet ve teslim süresi",
      "Huni: ziyaretten siparişe",
      "Mum: KİTAŞ hisse fiyatı",
      "Derinlik: alış ve satış emirleri",
      "Yaşam döngüsü: yeni, geri dönen, kaybedilen",
    ]) {
      await expect(canvas.getByRole("img", { name: title })).toBeVisible();
      await expect(canvas.getByRole("table", { name: title })).toBeInTheDocument();
    }
    const candles = canvas.getByRole("table", { name: "Mum: KİTAŞ hisse fiyatı" });
    await expect(within(candles).getByRole("columnheader", { name: "Kapanış" })).toBeInTheDocument();
    const scatter = canvas.getByRole("table", { name: "Saçılım: sepet ve teslim süresi" });
    await expect(within(scatter).getByRole("columnheader", { name: "Teslim (gün)" })).toBeInTheDocument();
  },
};

export const Patterns: StoryObj = {
  render: () => <KitCase name="Patterns" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const save = canvas.getByRole("button", { name: "Kaydet" });
    await expect(save).toBeDisabled();
    await expect(save).toHaveAccessibleDescription("Önce zorunlu alanları doldurun.");
    await userEvent.type(canvas.getByRole("textbox", { name: "Ad soyad" }), "Çağla Öztürk");
    await userEvent.type(canvas.getByRole("textbox", { name: "E-posta" }), "cagla@ornek.com.tr");
    await expect(save).toBeEnabled();
    outbox.length = 0;
    await userEvent.click(save);
    await expect(outbox.at(-1)).toMatchObject({ action: { name: "save_contact", context: { form: { name: "Çağla Öztürk", email: "cagla@ornek.com.tr" } } } });
    await expect(canvas.getByRole("list", { name: "Bildirimler" })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Yeni: ekip planı" })).toBeVisible();
  },
};

export const App: StoryObj = {
  // Toasts from earlier stories would queue this one's behind them.
  beforeEach: () => {
    toast.dismiss();
  },
  render: () => <KitCase name="App" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);
    // Run as the surface arrived: a toast, a draft in the message box, an order highlighted by the app's own function.
    await expect(await page.findByText("Rapor hazır")).toBeInTheDocument(); // in the toast live region, still fading in
    await expect(canvas.getByRole("textbox", { name: "Mesaj" })).toHaveValue("Aralık raporunu ekibe özetle");
    await expect(within(canvas.getByRole("list", { name: "Siparişler" })).getByText("Ajan vurguladı")).toBeVisible();
    // Kit's built-in announce, with no app code: the provider's live region says it.
    await waitFor(() => expect(page.getByText("Aralık raporu hazır, 3 sipariş var.")).toBeInTheDocument());
    // The app's own component, registered once on A2uiProvider: drawn, named for screen readers, and in the agent's catalog.
    await expect(canvas.getByRole("group", { name: "Sipariş 1042: kargoda, Yarın 14:00'e kadar" })).toBeVisible();
    await expect(canvas.getByRole("progressbar", { name: "Teslimat" })).toBeVisible();
    await expect(within(canvas.getByRole("list", { name: "Uygulama bileşenleri" })).getByText("OrderStatus")).toBeVisible();
    const fns = within(canvas.getByRole("list", { name: "Fonksiyonlar" }));
    for (const name of ["showToast · hemen", "announce · hemen", "highlightOrder · hemen", "setColorMode", "setDensity", "copyText", "navigate", "addToCart"]) await expect(fns.getByText(name)).toBeVisible();
    // The rest wait for a press.
    await expect(canvas.queryByRole("list", { name: "Gönderilen mesajlar" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Taslağı gönder" }));
    await expect(within(canvas.getByRole("list", { name: "Gönderilen mesajlar" })).getByText("Aralık raporunu ekibe özetle")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Siparişlere git" }));
    await expect(canvas.getByText("Siparişler", { selector: "span" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Kupayı sepete ekle" }));
    await expect(canvas.getByText(/Sepet: 1 ürün/)).toBeVisible();
    await expect(await page.findByText("Seramik kupa sepete eklendi")).toBeInTheDocument(); // in the toast live region, still fading in
    await userEvent.click(canvas.getByRole("button", { name: "Kenar çubuğunu aç" }));
    const drawer = await page.findByRole("dialog", { name: "Mağaza" });
    await expect(within(drawer).getByRole("button", { name: "Siparişler" })).toHaveAttribute("aria-current", "page");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(page.queryByRole("dialog", { name: "Mağaza" })).toBeNull());
    await userEvent.click(await canvas.findByRole("button", { name: "Komut paletinde ara" }));
    const palette = await page.findByRole("dialog", { name: "Komut paleti" });
    await expect(within(palette).getByRole("combobox")).toHaveValue("sipariş");
    await userEvent.keyboard("{Escape}");
  },
};

/**
 * A decision engine drives the surface (@kit/decisions): values come from decide, the tax field from Show, the coupon
 * button sends an event with emit. The agent's steps change the graph over callRendererFunction; the inspector shows
 * the graph, the journal of who did what, and why a value is what it is.
 */
export const Decisions: StoryObj = {
  beforeEach: () => {
    toast.dismiss();
  },
  render: () => <KitCase name="Decisions" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const page = within(document.body);
    const form = within(canvas.getByRole("region", { name: "Ödeme" }));
    const total = () => form.getByText("Ödenecek").nextElementSibling;
    // 420 ₺, Ankara, no coupon: 420 + 59,90 shipping.
    await expect(total()).toHaveTextContent("₺479,90");
    await expect(form.getByText("Kargo bedava için 330 ₺ daha ekleyin.")).toBeVisible();
    // Show follows the decision: the tax field appears only for a company invoice.
    await expect(form.queryByRole("textbox", { name: "Vergi numarası" })).toBeNull();
    await userEvent.click(form.getByRole("switch", { name: "Kurumsal fatura" }));
    await expect(await form.findByRole("textbox", { name: "Vergi numarası" })).toBeVisible();

    // The decision right now: every value with its reason, in words.
    const flow = within(canvas.getByRole("region", { name: "Karar akışı" }));
    await expect(flow.getByRole("radio", { name: "Şu anki durum" })).toHaveAttribute("aria-checked", "true");
    const decisions = within(flow.getByRole("list", { name: "Kararlar" }));
    await expect(decisions.getByRole("button", { name: /Kargo ücreti \(₺\).*59,9.*Ara toplam 420, Şehir “ank” → 3\. satır: diğer durumlar/ })).toBeVisible();
    await expect(decisions.getByRole("button", { name: /Ödenecek \(₺\).*araToplam \+ kargo → 420 \+ 59,9/ })).toBeVisible();
    // Picking a line lights its path and says where it comes from and what it affects.
    await userEvent.click(decisions.getByRole("button", { name: /Ödenecek \(₺\)/ }));
    const detail = within(flow.getByRole("region", { name: "Ayrıntı: Ödenecek (₺)" }));
    await expect(within(detail.getByRole("list", { name: "Nereden geliyor" })).getByRole("button", { name: /Kargo ücreti/ })).toBeVisible();
    const tree = within(flow.getByRole("group", { name: "Karar ağacı" }));
    const card = (id: string) => canvasElement.querySelector(`[data-flow-node="${id}"]`); // kit-allow: a CSS selector, not a class
    await expect(card("kargo")).toHaveClass(/bg-brand-subtle/);
    await expect(card("vergiGerekli")).not.toHaveClass(/bg-brand-subtle/);
    await expect(tree.getAllByRole("button", { pressed: true })).toHaveLength(1);

    // Why not the other rows, and the nearest change that would give another value.
    await userEvent.click(decisions.getByRole("button", { name: /Kargo ücreti \(₺\)/ }));
    const shipping = within(flow.getByRole("region", { name: "Ayrıntı: Kargo ücreti (₺)" }));
    await expect(within(shipping.getByRole("list", { name: "Neden öteki satırlar değil" })).getByText("Ara toplam ≥ 750 olmalı; şu an 420 (330 eksik)")).toBeVisible();
    // The basket amount is found through the subtotal it feeds, on the slider's 50 ₺ steps.
    const changes = within(shipping.getByRole("list", { name: "Ne değişseydi farklı olurdu" }));
    await expect(changes.getByRole("button", { name: /Sepet tutarı \(₺\) 750 ya da üstü olsaydı → 0.*Ara toplam \(₺\) 420 → 750/ })).toBeVisible();
    // The whole table is one click away; the lines above already say what it shows.
    await expect(shipping.queryByRole("list", { name: "Tablonun satırları" })).toBeNull();
    await userEvent.click(shipping.getByRole("button", { name: "Tablonun bütün satırları (3)" }));
    await expect(shipping.getByRole("button", { name: "Tablonun bütün satırları (3)" })).toHaveAttribute("aria-expanded", "true");
    await expect(within(shipping.getByRole("list", { name: "Tablonun satırları" })).getAllByRole("listitem").length).toBeGreaterThan(3);
    // What if: tried in the view only, the form keeps today's values.
    await userEvent.click(within(shipping.getByRole("list", { name: "Ne değişseydi farklı olurdu" })).getByRole("button", { name: /Teslimat şehri “ist” olsaydı → 39,9/ }));
    const trial = within(shipping.getByRole("group", { name: "Teslimat şehri “ist” olsaydı" }));
    await expect(trial.getByText(/59,9 → 39,9/)).toBeVisible();
    await expect(card("kargo")).toHaveTextContent("olsaydı");
    await expect(total()).toHaveTextContent("₺479,90");
    await userEvent.click(trial.getByRole("button", { name: "Denemeyi bitir" }));
    await expect(card("kargo")).not.toHaveTextContent("olsaydı");
    // On the amount itself: the suggestion says which test it reaches, and what the slider can take.
    await userEvent.click(card("tutar")!);
    const amount = within(flow.getByRole("region", { name: "Ayrıntı: Sepet tutarı (₺)" }));
    await expect(amount.getByRole("button", { name: "750 · Ara toplam (₺) ≥ 750" })).toBeVisible();
    await expect(amount.getByText("Alabileceği değerler: 0–1.500, adım 50")).toBeVisible();
    await userEvent.click(amount.getByRole("button", { name: "750 · Ara toplam (₺) ≥ 750" }));
    await expect(within(amount.getByRole("group", { name: "Sepet tutarı (₺) 750 olsaydı" })).getByText(/59,9 → 0/)).toBeVisible();
    await expect(total()).toHaveTextContent("₺479,90");
    // An input tried with a value: the screen element it would hide is named.
    await userEvent.click(card("kurumsal")!);
    const company = within(flow.getByRole("region", { name: "Ayrıntı: Kurumsal fatura" }));
    await userEvent.click(company.getByRole("button", { name: "hayır" }));
    await expect(within(company.getByRole("group", { name: "Kurumsal fatura hayır olsaydı" })).getByText(/gizlenirdi/)).toBeVisible();
    await expect(form.getByRole("textbox", { name: "Vergi numarası" })).toBeVisible();
    // Only this path: the cards that have nothing to do with it leave the tree.
    await userEvent.click(company.getByRole("button", { name: "Yalnızca bu yolu göster" }));
    await expect(card("indirim")).toBeNull();
    await userEvent.click(company.getByRole("button", { name: "Bütün ağacı göster" }));
    await expect(card("indirim")).not.toBeNull();
    await userEvent.click(company.getByRole("button", { name: "Seçimi kaldır" }));
    // The tree is one tab stop: closing puts the keyboard back on the card, the arrows move, Enter picks, Esc closes.
    await waitFor(() => expect(card("kurumsal")).toHaveFocus());
    await expect(card("kurumsal")).toHaveAttribute("tabindex", "0");
    await userEvent.keyboard("{ArrowUp}");
    const above = document.activeElement as HTMLElement;
    await expect(above).toHaveAttribute("data-flow-node");
    await expect(above).not.toBe(card("kurumsal"));
    await expect(card("kurumsal")).toHaveAttribute("tabindex", "-1");
    await userEvent.keyboard("{Enter}");
    await expect(above).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("{Escape}");
    await expect(above).toHaveAttribute("aria-pressed", "false");
    await expect(flow.queryByRole("region", { name: /^Ayrıntı:/ })).toBeNull();

    // emit from a Button: the rule sets the coupon, the table picks 10 %, the app's toast runs.
    await userEvent.type(form.getByRole("textbox", { name: "Kupon kodu" }), "yuzde10");
    await userEvent.click(form.getByRole("button", { name: "Uygula" }));
    await expect(total()).toHaveTextContent("₺437,90");
    await expect(await page.findByText("Kupon uygulandı")).toBeInTheDocument();

    // Step by step: who did it and the path it took, from the button to the toast.
    await userEvent.click(flow.getByRole("radio", { name: /Adım adım/ }));
    const path = within(flow.getByRole("list", { name: "Yol" }));
    await expect(path.getByText("Kullanıcı kupon girince")).toBeVisible();
    await expect(path.getByText("boş → “YUZDE10”")).toBeVisible();
    await expect(path.getByText("479,9 → 437,9")).toBeVisible();
    await expect(path.getByText("showToast()")).toBeVisible();
    await expect(card("indirim")).toHaveClass(/bg-brand-subtle/);

    // The agent changes the graph: accepted, rejected (typo, failing test) and a stale revision.
    await userEvent.click(canvas.getByRole("button", { name: "Kış kampanyası ekle" }));
    await expect(canvas.getByText("Kabul edildi → revizyon 2")).toBeVisible();
    await expect(flow.getByText(/grafı değiştirdi → revizyon 2/, { selector: "span.text-label" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Hatalı ifade gönder" }));
    await expect(canvas.getByText(/Reddedildi: .*Unknown name "kargoo"/)).toBeVisible();
    await expect(flow.getAllByText(/Unknown name "kargoo"/).length).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole("button", { name: "Testi bozan değişiklik" }));
    await expect(canvas.getByText(/test "hoş geldin kuponu": odenecek 309.9 olmalı, 319.9 çıktı/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Eski revizyonla yaz" }));
    await expect(canvas.getByText(/Çakışma: graf şu an revizyon 2/)).toBeVisible();
    await expect(total()).toHaveTextContent("₺437,90");
    // Earlier steps stay one click away.
    const steps = within(flow.getByRole("list", { name: "Karar motorunda olan adımlar" }));
    await userEvent.click(steps.getByRole("button", { name: /“Uygula” düğmesine bastı/ }));
    await expect(within(flow.getByRole("list", { name: "Yol" })).getByText("showToast()")).toBeVisible();
  },
};

export const Accessibility: StoryObj = {
  render: () => <KitCase name="Accessibility" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const errors = canvas.getByRole("region", { name: "Ajana dönen hatalar" });
    await waitFor(() => expect(within(errors).getAllByRole("listitem")).toHaveLength(3));
    await expect(errors).toHaveTextContent('TextField "field" needs "label"');
    await expect(errors).toHaveTextContent('Button "icon_btn" has no text');
    await expect(errors).toHaveTextContent('Chart "chart" needs "title"');
  },
  // The surface is broken on purpose; the story shows what the agent is told, so axe would only repeat it.
  parameters: { a11y: { test: "off" } },
};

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
