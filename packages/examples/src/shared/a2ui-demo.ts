// A2UI surfaces that show the Kit catalog layer by layer, shared by Storybook (web) and the Expo app (native).
import { KIT_CATALOG_ID, KIT_PATTERNS, type Component } from "@kit/a2ui/core";

type Messages = Record<string, unknown>[];

const surface = (surfaceId: string, components: Component[], dataModel?: Record<string, unknown>): Messages => [
  { version: "1.0", createSurface: { surfaceId, catalogId: KIT_CATALOG_ID, components, dataModel } },
];
const text = (id: string, value: string, extra: Partial<Component> = {}): Component => ({ id, component: "Text", text: value, ...extra });
const button = (id: string, label: string, extra: Partial<Component> = {}): Component[] => [
  { id, component: "Button", child: `${id}_t`, action: { event: { name: id } }, ...extra },
  text(`${id}_t`, label),
];

const STYLES = [
  ["display-sm", "Kit tasarım sistemi"],
  ["heading-lg", "Sipariş özeti"],
  ["heading-md", "Teslimat bilgileri"],
  ["heading-sm", "Ödeme yöntemi"],
  ["body-lg", "Çağla, siparişin yola çıktı."],
  ["body-md", "Kargo İzmir aktarma merkezinde; yarın teslim edilir."],
  ["label", "Teslimat adresi"],
  ["caption", "Güncellendi: 2 dakika önce"],
  ["footnote", "Fiyatlara KDV dahildir."],
  ["code", "SIP-1042-ÇĞ"],
] as const;
const FILLS = ["surface-2", "surface-3", "neutral", "brand", "positive", "warning", "negative", "info"] as const;
const GAPS = ["xs", "sm", "md", "lg", "xl"] as const;

/** Foundations: type roles, text tones, fills (tones stay readable on each) and the space scale. */
export const A2UI_FOUNDATIONS = surface("foundations", [
  { id: "root", component: "Column", gap: "xl", children: ["type", "tones", "fills", "space"] },
  { id: "type", component: "Column", gap: "sm", children: ["type_h", ...STYLES.map(([s]) => `ts_${s}`)] },
  text("type_h", "Yazı rolleri", { style: "label", tone: "subtle" }),
  // Heading samples share level 3, so the page's heading outline stays in order.
  ...STYLES.map(([style, value]) => text(`ts_${style}`, value, { style, ...(style.startsWith("display") || style.startsWith("heading") ? { level: 3 } : {}) })),
  { id: "tones", component: "Column", gap: "xs", children: ["tones_h", "tone_row"] },
  text("tones_h", "Metin tonları", { style: "label", tone: "subtle" }),
  { id: "tone_row", component: "Row", gap: "md", children: ["tn_default", "tn_subtle", "tn_brand", "tn_positive", "tn_warning", "tn_negative", "tn_info"] },
  ...(["default", "subtle", "brand", "positive", "warning", "negative", "info"] as const).map((t) => text(`tn_${t}`, `${t}`, { tone: t })),
  { id: "fills", component: "Column", gap: "xs", children: ["fills_h", "fills_note", "fill_row"] },
  text("fills_h", "Yüzeyler", { style: "label", tone: "subtle" }),
  text("fills_note", "Her kutuda `negative` tonlu metin istendi; okunmayacağı yüzeylerde varsayılan tona döner.", { style: "caption" }),
  { id: "fill_row", component: "Row", gap: "sm", children: FILLS.map((f) => `fill_${f}`) },
  ...FILLS.flatMap((f): Component[] => [
    { id: `fill_${f}`, component: "Column", surface: f, padding: "md", radius: "lg", gap: "xs", children: [`fill_${f}_n`, `fill_${f}_t`] },
    text(`fill_${f}_n`, f, { style: "label" }),
    text(`fill_${f}_t`, "İade", { tone: "negative" }),
  ]),
  { id: "space", component: "Column", gap: "sm", children: ["space_h", ...GAPS.map((g) => `gap_${g}`)] },
  text("space_h", "Aralık ölçeği", { style: "label", tone: "subtle" }),
  ...GAPS.flatMap((g): Component[] => [
    { id: `gap_${g}`, component: "Row", gap: g, align: "center", "@accessibility": { label: `Aralık ${g}` }, children: [`gap_${g}_n`, `gap_${g}_a`, `gap_${g}_b`, `gap_${g}_c`] },
    text(`gap_${g}_n`, g, { style: "code" }),
    ...["a", "b", "c"].map((k): Component => ({ id: `gap_${g}_${k}`, component: "Column", surface: "brand", radius: "sm", padding: "sm", children: [`gap_${g}_${k}_t`] })),
    ...["a", "b", "c"].map((k) => text(`gap_${g}_${k}_t`, k.toLocaleUpperCase("tr-TR"), { style: "caption", tone: "default" })),
  ]),
]);

/** Primitives: badges, avatars, buttons, icons, progress, loading, switch and select. */
export const A2UI_PRIMITIVES = surface(
  "primitives",
  [
    { id: "root", component: "Column", gap: "lg", children: ["badges", "avatars", "buttons", "icons", "progress", "spin", "skel", "notify", "city"] },
    { id: "badges", component: "Row", gap: "sm", "@accessibility": { label: "Durumlar" }, children: ["b1", "b2", "b3", "b4", "b5", "b6"] },
    { id: "b1", component: "Badge", text: "Taslak" },
    { id: "b2", component: "Badge", text: "Yeni", tone: "brand" },
    { id: "b3", component: "Badge", text: "Teslim edildi", tone: "positive" },
    { id: "b4", component: "Badge", text: "Gecikti", tone: "warning" },
    { id: "b5", component: "Badge", text: "İptal", tone: "negative" },
    { id: "b6", component: "Badge", text: "Kargoda", tone: "info", appearance: "solid" },
    { id: "avatars", component: "Row", gap: "sm", align: "center", children: ["av1", "av2", "av3"] },
    { id: "av1", component: "Avatar", name: "Şule Yılmaz", size: "sm" },
    { id: "av2", component: "Avatar", name: "Çağla Öztürk" },
    { id: "av3", component: "Avatar", name: "İlker Güneş", size: "lg" },
    { id: "buttons", component: "Row", gap: "sm", align: "center", children: ["bt_primary", "bt_secondary", "bt_outline", "bt_ghost", "bt_destructive", "bt_link", "bt_add", "bt_icon"] },
    ...button("bt_primary", "Kaydet", { variant: "primary" }),
    ...button("bt_secondary", "Vazgeç", { variant: "secondary" }),
    ...button("bt_outline", "Önizle", { variant: "outline" }),
    ...button("bt_ghost", "Paylaş", { variant: "ghost" }),
    ...button("bt_destructive", "Sil", { variant: "destructive" }),
    ...button("bt_link", "Ayrıntılar", { variant: "link" }),
    ...button("bt_add", "Ekle", { variant: "outline", icon: "add", size: "sm" }),
    { id: "bt_icon", component: "Button", variant: "ghost", child: "bt_icon_i", action: { event: { name: "settings" } }, "@accessibility": { label: "Ayarlar" } },
    { id: "bt_icon_i", component: "Icon", name: "settings" },
    { id: "icons", component: "Row", gap: "md", align: "center", children: ["ic_sm", "ic_md", "ic_lg", "ic_xl"] },
    { id: "ic_sm", component: "Icon", name: "star", size: "sm", tone: "warning" },
    { id: "ic_md", component: "Icon", name: "favorite", tone: "negative", "@accessibility": { label: "Favori" } },
    { id: "ic_lg", component: "Icon", name: "check", size: "lg", tone: "positive" },
    { id: "ic_xl", component: "Icon", name: "info", size: "xl", tone: "info" },
    { id: "progress", component: "Progress", label: "Yükleme", value: { "@path": "/upload" }, showValue: true },
    { id: "spin", component: "Spinner", label: "Siparişler yükleniyor" },
    { id: "skel", component: "Skeleton", lines: 3 },
    { id: "notify", component: "Switch", label: "Bildirimler", description: "Sipariş durumu değişince haber ver.", value: { "@path": "/notify" } },
    { id: "city", component: "Select", label: "Şehir", placeholder: "Seçin", value: { "@path": "/city" }, options: [{ label: "İstanbul", value: "ist" }, { label: "İzmir", value: "izm" }, { label: "Çanakkale", value: "cnk" }] },
  ],
  { upload: 64, notify: true, city: "izm" },
);

const MONTHS = [
  { ay: "Temmuz", satis: 142, iade: 21 },
  { ay: "Ağustos", satis: 186, iade: 30 },
  { ay: "Eylül", satis: 305, iade: 42 },
  { ay: "Ekim", satis: 237, iade: 35 },
  { ay: "Kasım", satis: 273, iade: 28 },
  { ay: "Aralık", satis: 309, iade: 33 },
];

/** Components: alerts, accordion, rows, empty state, table, key/value, stats and charts. */
export const A2UI_COMPONENTS = surface(
  "components",
  [
    { id: "root", component: "Column", gap: "lg", children: ["al_info", "al_warn", "faq", "rows", "empty", "pairs", "stats", "bar", "line", "donut", "table"] },
    { id: "al_info", component: "Alert", tone: "info", text: "Kargo şirketi teslimattan önce SMS gönderir." },
    { id: "al_warn", component: "Alert", tone: "warning", title: "Adres eksik", text: "Teslimat için apartman numarasını ekleyin.", action: "al_fix" },
    ...button("al_fix", "Düzenle", { variant: "outline", size: "sm" }),
    {
      id: "faq",
      component: "Accordion",
      open: [0],
      items: [
        { title: "İade süresi kaç gün?", child: "faq_1" },
        { title: "Kargo ücreti ne kadar?", child: "faq_2" },
      ],
    },
    text("faq_1", "Ürünü teslim aldıktan sonra **14 gün** içinde iade edebilirsiniz."),
    text("faq_2", "₺500 üzeri siparişlerde kargo ücretsiz."),
    { id: "rows", component: "List", gap: "xs", "@accessibility": { label: "Son siparişler" }, children: ["row1", "row2"] },
    // kit-allow: "#1042" is an order number in sample text, not a colour
    { id: "row1", component: "Item", variant: "outline", icon: "shoppingCart", title: "Seramik kupa", description: "Sipariş #1042 · İzmir", trailing: "row1_b", action: { event: { name: "open_order", context: { id: "1042" } } } },
    { id: "row1_b", component: "Badge", text: "Kargoda", tone: "info" },
    { id: "row2", component: "Item", variant: "outline", avatar: "Şule Yılmaz", title: "Şule Yılmaz", description: "3 sipariş · Çanakkale", trailing: "row2_b" },
    { id: "row2_b", component: "Badge", text: "Teslim edildi", tone: "positive" },
    { id: "empty", component: "Empty", icon: "search", title: "Sonuç bulunamadı", text: "Başka bir kelimeyle deneyin.", action: "empty_btn" },
    ...button("empty_btn", "Filtreleri temizle", { variant: "outline" }),
    { id: "pairs", component: "KeyValue", items: [{ label: "Ara toplam", value: "₺1.149,90" }, { label: "Kargo", value: "₺100,00" }, { label: "Toplam", value: { "@call": "formatCurrency", args: { value: 1249.9, currency: "TRY" } } }] },
    { id: "stats", component: "Row", gap: "md", children: ["st1", "st2"] },
    { id: "st1", component: "Stat", weight: 1, label: "Satış", value: "₺309 B", delta: 13.2, deltaLabel: "geçen aya göre", trend: MONTHS.map((m) => m.satis) },
    { id: "st2", component: "Stat", weight: 1, label: "İade oranı", value: "%10,7", delta: -1.4, deltaLabel: "geçen aya göre" },
    { id: "bar", component: "Chart", kind: "bar", title: "Aylık satış ve iade", description: "Eylül ve Aralık zirve ayları.", data: { "@path": "/months" }, x: "ay", xLabel: "Ay", series: [{ key: "satis", label: "Satış" }, { key: "iade", label: "İade" }] },
    { id: "line", component: "Chart", kind: "line", height: "sm", title: "Satış eğilimi", data: { "@path": "/months" }, x: "ay", xLabel: "Ay", series: [{ key: "satis", label: "Satış" }] },
    { id: "donut", component: "Chart", kind: "donut", title: "Kanallara göre satış", data: { "@path": "/channels" }, x: "kanal", xLabel: "Kanal", series: [{ key: "pay", label: "Pay" }] },
    { id: "table", component: "Table", caption: "Aylık satış ve iade", columns: [{ key: "ay", label: "Ay" }, { key: "satis", label: "Satış", align: "end" }, { key: "iade", label: "İade", align: "end" }], rows: { "@path": "/months" }, pageSize: 4 },
  ],
  {
    months: MONTHS,
    channels: [
      { kanal: "Web", pay: 46 },
      { kanal: "Mobil", pay: 34 },
      { kanal: "Mağaza", pay: 20 },
    ],
  },
);

/** One surface per pattern (KIT_PATTERNS), each with its own data model. */
export const A2UI_PATTERNS: Record<string, Messages> = Object.fromEntries(
  Object.entries(KIT_PATTERNS).map(([name, p]) => [name, surface(`pattern-${name}`, p.components, p.dataModel)]),
);

/** Mistakes an agent can make: each comes back as an "Accessibility:" error, and the surface still draws. */
export const A2UI_ACCESSIBILITY = surface("a11y", [
  { id: "root", component: "Column", gap: "md", children: ["field", "icon_btn", "chart"] },
  { id: "field", component: "TextField", placeholder: "E-posta" },
  { id: "icon_btn", component: "Button", variant: "ghost", child: "icon", action: { event: { name: "close" } } },
  { id: "icon", component: "Icon", name: "close" },
  { id: "chart", component: "Chart", kind: "bar", data: [{ ay: "Ekim", satis: 237 }], x: "ay", series: [{ key: "satis", label: "Satış" }] },
]);

export type A2uiCase = "Foundations" | "Primitives" | "Components" | "Patterns" | "Accessibility";
export const A2UI_CASES: A2uiCase[] = ["Foundations", "Primitives", "Components", "Patterns", "Accessibility"];

/** Surfaces of a case, in order: [surfaceId, messages]. */
export function a2uiSurfaces(name: A2uiCase): [string, Messages][] {
  switch (name) {
    case "Foundations":
      return [["foundations", A2UI_FOUNDATIONS]];
    case "Primitives":
      return [["primitives", A2UI_PRIMITIVES]];
    case "Components":
      return [["components", A2UI_COMPONENTS]];
    case "Patterns":
      return Object.entries(A2UI_PATTERNS).map(([n, m]) => [`pattern-${n}`, m]);
    case "Accessibility":
      return [["a11y", A2UI_ACCESSIBILITY]];
  }
}
