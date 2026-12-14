// A scripted agent for the chat examples: answers with Markdown and A2UI v1.0 surfaces, and reacts to their actions.
// No network; the same script drives the web and the native screen, Storybook and the end-to-end tests.
import { BASIC_CATALOG_ID, type ActionMessage, type AgentMessage } from "@kit/a2ui/core";

export interface DemoReply {
  text: string;
  /** A2UI messages that create and fill one surface shown under the text. */
  a2ui?: { surfaceId: string; messages: AgentMessage[] };
}

const V = "1.0";

export function orderSurface(surfaceId: string): DemoReply["a2ui"] {
  return {
    surfaceId,
    messages: [
      {
        version: V,
        createSurface: {
          surfaceId,
          catalogId: BASIC_CATALOG_ID,
          dataModel: {
            order: {
              no: "1042",
              status: "Kargoda",
              eta: "2026-12-12T00:00:00",
              items: [
                { name: "Çekirdek kahve, 250 g", qty: 2, price: 389.5 },
                { name: "Rize çayı, 500 g", qty: 1, price: 470.9 },
              ],
              total: 1249.9,
            },
          },
          components: [
            { id: "root", component: "Card", child: "order_col" },
            { id: "order_col", component: "Column", children: ["order_head", "order_status", "order_items", "order_div", "order_total", "order_track"] },
            { id: "order_head", component: "Text", text: { "@call": "formatString", args: { value: "### Sipariş no. ${/order/no}" } } },
            {
              id: "order_status",
              component: "Text",
              variant: "caption",
              text: { "@call": "formatString", args: { value: "${/order/status} · tahmini teslim ${formatDate(value:${/order/eta}, format:'d MMMM EEEE')}" } },
            },
            { id: "order_items", component: "List", children: { path: "/order/items", componentId: "item_row" } },
            { id: "item_row", component: "Row", justify: "spaceBetween", align: "center", children: ["item_name", "item_price"] },
            { id: "item_name", component: "Text", text: { "@call": "formatString", args: { value: "${qty} × ${name}" } }, weight: 1 },
            { id: "item_price", component: "Text", text: { "@call": "formatCurrency", args: { value: { "@path": "price" }, currency: "TRY" } } },
            { id: "order_div", component: "Divider" },
            {
              id: "order_total",
              component: "Text",
              text: { "@call": "formatString", args: { value: "**Toplam:** ${formatCurrency(value:${/order/total}, currency:'TRY')}" } },
            },
            { id: "order_track", component: "Button", variant: "primary", child: "order_track_label", action: { event: { name: "track_order", context: { orderNo: { "@path": "/order/no" } } } } },
            { id: "order_track_label", component: "Text", text: "Kargoyu izle" },
          ],
        },
      },
    ],
  };
}

export function bookingSurface(surfaceId: string): DemoReply["a2ui"] {
  const required = (path: string, message: string) => ({ condition: { "@call": "required", args: { value: { "@path": path } } }, message });
  return {
    surfaceId,
    messages: [
      {
        version: V,
        createSurface: {
          surfaceId,
          catalogId: BASIC_CATALOG_ID,
          dataModel: { booking: { name: "", date: "2026-12-12T19:30", guests: ["2"], terrace: false, confirmed: false } },
          components: [
            { id: "root", component: "Card", child: "bk_col" },
            { id: "bk_col", component: "Column", children: ["bk_title", "bk_name", "bk_when", "bk_guests", "bk_terrace", "bk_submit"] },
            { id: "bk_title", component: "Text", text: "### Masa ayırt" },
            { id: "bk_name", component: "TextField", label: "Ad soyad", placeholder: "Şule Yılmaz", value: { "@path": "/booking/name" }, "@checks": [required("/booking/name", "Adınızı yazın.")] },
            { id: "bk_when", component: "DateTimeInput", label: "Tarih ve saat", enableDate: true, enableTime: true, value: { "@path": "/booking/date" } },
            {
              id: "bk_guests",
              component: "ChoicePicker",
              label: "Kişi sayısı",
              displayStyle: "chips",
              options: ["1", "2", "3", "4", "5+"].map((v) => ({ label: v, value: v })),
              value: { "@path": "/booking/guests" },
            },
            { id: "bk_terrace", component: "CheckBox", label: "Teras masası olsun", value: { "@path": "/booking/terrace" } },
            {
              id: "bk_submit",
              component: "Button",
              variant: "primary",
              child: "bk_submit_label",
              "@checks": [required("/booking/name", "Adınızı yazın.")],
              action: {
                event: {
                  name: "confirm_booking",
                  context: { name: { "@path": "/booking/name" }, date: { "@path": "/booking/date" }, guests: { "@path": "/booking/guests" }, terrace: { "@path": "/booking/terrace" } },
                },
              },
            },
            { id: "bk_submit_label", component: "Text", text: "Rezervasyonu onayla" },
          ],
        },
      },
    ],
  };
}

let counter = 0;
const nextId = (prefix: string) => `${prefix}_${++counter}`;

/** The reply to a user message. */
export function replyTo(text: string): DemoReply {
  const t = text.toLocaleLowerCase("tr");
  if (/sipariş|kargo|order/.test(t)) {
    return { text: "Son siparişiniz kargoda. Ayrıntılar aşağıda; kargoyu buradan izleyebilirsiniz.", a2ui: orderSurface(nextId("order")) };
  }
  if (/masa|rezervasyon|book/.test(t)) {
    return { text: "Tabii. Formu doldurun, uygun masayı ayırayım.", a2ui: bookingSurface(nextId("booking")) };
  }
  return {
    text: "Size şunlarda yardımcı olabilirim:\n\n- **Sipariş takibi**: \"Siparişim nerede?\" yazın.\n- **Masa ayırtma**: \"Yarın akşam için masa\" yazın.\n\nYanıtlar `A2UI` yüzeyleriyle gelir: kartlar, formlar ve butonlar.",
  };
}

/** The reply to an action a surface sent (a Button press). */
export function replyToAction(message: ActionMessage): DemoReply | undefined {
  const { name, context } = message.action;
  if (name === "track_order") return { text: `Sipariş no. ${context.orderNo} şu an **İzmir aktarma merkezinde**. Yarın dağıtıma çıkacak.` };
  if (name === "confirm_booking") {
    const guests = Array.isArray(context.guests) ? context.guests.join(", ") : String(context.guests ?? "");
    const when = String(context.date ?? "").replace("T", " ");
    return { text: `Rezervasyonunuz alındı: **${context.name}**, ${when}, ${guests} kişi${context.terrace ? ", teras" : ""}. Onay SMS ile gelecek.` };
  }
  return undefined;
}

export interface DemoTurn {
  id: string;
  from: "user" | "assistant";
  text: string;
  surfaceId?: string;
}

/** A finished conversation used by the "with history" screens and the visual tests. */
export function sampleConversation(): { turns: DemoTurn[]; messages: AgentMessage[] } {
  const order = orderSurface("order_sample")!;
  const booking = bookingSurface("booking_sample")!;
  return {
    turns: [
      { id: "u1", from: "user", text: "Siparişim nerede?" },
      { id: "a1", from: "assistant", text: "Son siparişiniz kargoda. Ayrıntılar aşağıda; kargoyu buradan izleyebilirsiniz.", surfaceId: order.surfaceId },
      { id: "u2", from: "user", text: "Cumartesi akşamı için masa ayırtır mısın?" },
      { id: "a2", from: "assistant", text: "Tabii. Formu doldurun, uygun masayı ayırayım.", surfaceId: booking.surfaceId },
    ],
    messages: [...order.messages, ...booking.messages],
  };
}

/** A short finished exchange for the conversations other than the first (which is sampleConversation). */
export function conversationTurns(index: number): DemoTurn[] {
  const q: Record<number, [string, string]> = {
    1: ["Cumartesi akşamı dört kişilik masa var mı?", "Cumartesi 20:00 için dört kişilik iki masa boş: biri teras, biri salonda. Hangisini ayırayım?"],
    2: ["İade süresi kaç gün?", "Ürünü teslim aldıktan sonra **14 gün** içinde iade edebilirsiniz. Kargo ücreti bizden."],
    3: ["Sabahları ne içmeliyim?", "Hafif içimli bir **Etiyopya** filtre kahve ya da sütlü bir **flat white** güne iyi başlatır."],
    4: ["Fatura adresimi değiştirmek istiyorum.", "Hesabım › Adresler sayfasından yeni adres ekleyip **Fatura adresi** olarak işaretleyebilirsiniz."],
  };
  const [u, a] = q[index] ?? q[2]!;
  return [
    { id: `h${index}u`, from: "user", text: u },
    { id: `h${index}a`, from: "assistant", text: a },
  ];
}

export const CONVERSATIONS = ["Sipariş 1042 kargo durumu", "Cumartesi masa rezervasyonu", "İade politikası", "Kahve önerileri", "Fatura adresi değişikliği"];
export const MODELS = [
  { id: "derin", label: "Derin 5.5", description: "Karmaşık işler ve günlük görevler için" },
  { id: "denge", label: "Denge 5.5", description: "Basit işlerde en verimli" },
  { id: "cevik", label: "Çevik 5.5", description: "Hızlı yanıtlar için en hızlı" },
];

/** Text of the chat catalog cases (web and native). */
export const CHAT_TEXT = {
  question: "Siparişim nerede?",
  answer: "Son siparişiniz kargoda; yarın İzmir'e ulaşacak.",
  typing: "Yanıt yazılıyor",
  placeholder: "Size nasıl yardımcı olabilirim?",
  send: "Mesajı gönder",
  stop: "Durdur",
  sent: "Gönderildi",
  disclaimer: "Kit yapay zekâdır ve hata yapabilir.",
  greeting: "Günaydın, Şule",
};

export const CHAT_FILES = [
  { name: "fatura-aralık.pdf", detail: "PDF · 248 KB" },
  { name: "stok-sayımı-şubat.xlsx", detail: "XLSX · 31 KB" },
];
