// A2UI surfaces that show the Kit catalog layer by layer, shared by Storybook (web) and the Expo app (native).
import { KIT_CATALOG_ID, KIT_COMPONENTS, KIT_PATTERNS, type Component } from "@kit/a2ui/core";
import { A2UI_DECISIONS, DECISIONS_SURFACE } from "./a2ui-decisions-demo";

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

/** One surface per catalog component, from its spec's example: adding a spec adds it here. */
export const A2UI_CATALOG: [string, Messages][] = Object.entries(KIT_COMPONENTS).map(([name, spec]) => [`kit-${name}`, surface(`kit-${name}`, spec.example.components, spec.example.dataModel)]);

const CHART_MONTHS = [
  { ay: "Tem", satis: 186, iade: 22, hedef: 200 },
  { ay: "Ağu", satis: 305, iade: 41, hedef: 220 },
  { ay: "Eyl", satis: 237, iade: 35, hedef: 240 },
  { ay: "Eki", satis: 273, iade: 28, hedef: 260 },
  { ay: "Kas", satis: 209, iade: 30, hedef: 280 },
  { ay: "Ara", satis: 314, iade: 33, hedef: 300 },
];
const S = (key: string, label: string, extra: Record<string, unknown> = {}) => ({ key, label, ...extra });
const chart = (id: string, c: Record<string, unknown>): Component => ({ id, component: "Chart", data: { "@path": "/months" }, x: "ay", ...c });

/** Every chart kind and option the Chart component takes, one per case of the Kit chart catalog. */
export const A2UI_CHARTS = surface(
  "charts",
  [
    { id: "root", component: "Column", gap: "xl", children: ["bar", "hbar", "line", "area", "composed", "pie", "donut", "radar", "scatter", "funnel", "candles", "depth", "life"] },
    chart("bar", { kind: "bar", title: "Sütun: satış ve iade", series: [S("satis", "Satış"), S("iade", "İade")], yAxis: true }),
    chart("hbar", { kind: "horizontalBar", title: "Yatay çubuk: yığılmış", series: [S("satis", "Satış"), S("iade", "İade")], stacked: true }),
    chart("line", { kind: "line", title: "Çizgi: satış ve hedef", series: [S("satis", "Satış"), S("hedef", "Hedef", { dashed: true })] }),
    chart("area", { kind: "area", title: "Alan: yığılmış", series: [S("iade", "İade"), S("satis", "Satış")], stacked: true }),
    chart("composed", { kind: "composed", title: "Karma: sütun, çizgi ve hedef çizgisi", series: [S("satis", "Satış"), S("hedef", "Hedef", { type: "line" })], yAxis: true, reference: { value: 250, label: "Ortalama" } }),
    { id: "pie", component: "Chart", kind: "pie", title: "Pasta: satış kanalları", data: { "@path": "/channels" }, x: "kanal", series: [S("pay", "Pay")] },
    { id: "donut", component: "Chart", kind: "donut", title: "Halka: satış kanalları", data: { "@path": "/channels" }, x: "kanal", series: [S("pay", "Pay")] },
    { id: "radar", component: "Chart", kind: "radar", title: "Radar: destek ekipleri", data: { "@path": "/skills" }, x: "olcu", series: [S("a", "Ekip A"), S("b", "Ekip B")] },
    { id: "scatter", component: "Chart", kind: "scatter", title: "Saçılım: sepet ve teslim süresi", data: { "@path": "/orders" }, x: "sepet", y: "sure", xLabel: "Sepet (₺)", yLabel: "Teslim (gün)", series: [S("siparis", "Sipariş")] },
    { id: "funnel", component: "Chart", kind: "funnel", title: "Huni: ziyaretten siparişe", data: { "@path": "/funnel" }, x: "adim", series: [S("kisi", "Kişi")], height: "lg" },
    { id: "candles", component: "Chart", kind: "candles", title: "Mum: KİTAŞ hisse fiyatı", description: "3 günlük ortalamayla.", data: { "@path": "/prices" }, x: "gun", series: [S("ort", "3 günlük ortalama")], reference: { value: 42.5, label: "Ortalama ₺42,5" }, height: "lg" },
    { id: "depth", component: "Chart", kind: "area", curve: "step", title: "Derinlik: alış ve satış emirleri", data: { "@path": "/depth" }, x: "fiyat", series: [S("alis", "Alış"), S("satis", "Satış")], yAxis: true },
    { id: "life", component: "Chart", kind: "bar", stacked: true, title: "Yaşam döngüsü: yeni, geri dönen, kaybedilen", data: { "@path": "/life" }, x: "hafta", series: [S("yeni", "Yeni"), S("geri", "Geri dönen"), S("kayip", "Kaybedilen")], yAxis: true },
  ],
  {
    months: CHART_MONTHS,
    channels: [
      { kanal: "Web", pay: 46 },
      { kanal: "Mobil uygulama", pay: 34 },
      { kanal: "Mağaza", pay: 20 },
    ],
    skills: [
      { olcu: "Hız", a: 86, b: 64 },
      { olcu: "Çözüm", a: 72, b: 81 },
      { olcu: "Nezaket", a: 90, b: 88 },
      { olcu: "Takip", a: 61, b: 77 },
      { olcu: "Bilgi", a: 78, b: 70 },
    ],
    orders: [
      { sepet: 180, sure: 1 },
      { sepet: 420, sure: 2 },
      { sepet: 760, sure: 2 },
      { sepet: 1250, sure: 3 },
      { sepet: 310, sure: 4 },
      { sepet: 980, sure: 1 },
    ],
    funnel: [
      { adim: "Ziyaret", kisi: 12400 },
      { adim: "Sepet", kisi: 3100 },
      { adim: "Ödeme", kisi: 1480 },
      { adim: "Sipariş", kisi: 1170 },
    ],
    prices: [
      { gun: "Pzt", open: 41.2, high: 42.8, low: 40.9, close: 42.4, ort: null },
      { gun: "Sal", open: 42.4, high: 43.1, low: 41.7, close: 41.9, ort: null },
      { gun: "Çar", open: 41.9, high: 42.2, low: 40.6, close: 40.8, ort: 41.7 },
      { gun: "Per", open: 40.8, high: 42.9, low: 40.7, close: 42.6, ort: 41.8 },
      { gun: "Cum", open: 42.6, high: 44.0, low: 42.3, close: 43.7, ort: 42.4 },
    ],
    depth: [
      { fiyat: "41,0", alis: 980, satis: 0 },
      { fiyat: "41,5", alis: 640, satis: 0 },
      { fiyat: "42,0", alis: 310, satis: 0 },
      { fiyat: "42,5", alis: 0, satis: 280 },
      { fiyat: "43,0", alis: 0, satis: 590 },
      { fiyat: "43,5", alis: 0, satis: 870 },
    ],
    life: [
      { hafta: "H1", yeni: 420, geri: 180, kayip: -150 },
      { hafta: "H2", yeni: 380, geri: 210, kayip: -170 },
      { hafta: "H3", yeni: 460, geri: 230, kayip: -140 },
      { hafta: "H4", yeni: 510, geri: 260, kayip: -190 },
    ],
  },
);

/**
 * App functions: the agent makes the app act. Three calls run as the surface arrives (AppCall: a toast, a draft in the
 * message box, an order highlighted by the app's own function); the buttons run the rest only when pressed.
 */
const fnButton = (id: string, label: string, icon: string, call: string, args: Record<string, unknown> = {}, variant = "outline"): Component[] => [
  { id, component: "Button", variant, icon, child: `${id}_t`, action: { functionCall: { "@call": call, args } } },
  { id: `${id}_t`, component: "Text", text: label },
];
/** The "App" case: Kit's built-in functions, the app's own functions and the app's own component (OrderStatus). */
export const A2UI_APP: Messages = surface("app", [
  { id: "root", component: "Card", title: "Aralık raporu", description: "Ajan uygulamaya bunları yaptırabilir.", child: "body" },
  { id: "body", component: "Column", gap: "md", children: ["intro", "toast", "say", "draft", "mark", "status", "actions"] },
  { id: "intro", component: "Text", tone: "subtle", text: "Bu kart gelir gelmez bir bildirim gösterdi, ekran okuyucuya duyurdu, mesaj kutusuna taslak yazdı ve 1042 numaralı siparişi vurguladı. Aşağıdaki sipariş kartı uygulamanın kendi bileşeni. Düğmeler yalnızca basınca çalışır." },
  { id: "toast", component: "AppCall", call: { "@call": "showToast", args: { title: "Rapor hazır", description: "Aralık satışları eklendi.", tone: "positive" } } },
  { id: "say", component: "AppCall", call: { "@call": "announce", args: { text: "Aralık raporu hazır, 3 sipariş var." } } },
  { id: "status", component: "OrderStatus", order: "1042", status: "kargoda", eta: "Yarın 14:00'e kadar" },
  { id: "draft", component: "AppCall", call: { "@call": "prefillChat", args: { text: "Aralık raporunu ekibe özetle" } } },
  { id: "mark", component: "AppCall", call: { "@call": "highlightOrder", args: { order: "1042" } } },
  { id: "actions", component: "Row", gap: "sm", wrap: true, children: ["side", "find", "send", "go", "cart"] },
  ...fnButton("side", "Kenar çubuğunu aç", "menu", "openSidebar"),
  ...fnButton("find", "Komut paletinde ara", "search", "openCommand", { query: "sipariş" }),
  ...fnButton("send", "Taslağı gönder", "send", "sendChatMessage", { text: "Aralık raporunu ekibe özetle" }, "primary"),
  ...fnButton("go", "Siparişlere git", "arrowForward", "navigate", { to: "/siparisler" }),
  ...fnButton("cart", "Kupayı sepete ekle", "shoppingCart", "addToCart", { sku: "KUPA-01", name: "Seramik kupa" }),
]);

export type A2uiCase = "Foundations" | "Primitives" | "Components" | "Catalog" | "Charts" | "Patterns" | "App" | "Decisions" | "Accessibility";
export const A2UI_CASES: A2uiCase[] = ["Foundations", "Primitives", "Components", "Catalog", "Charts", "Patterns", "App", "Decisions", "Accessibility"];

/** Surfaces of a case, in order: [surfaceId, messages]. */
export function a2uiSurfaces(name: A2uiCase): [string, Messages][] {
  switch (name) {
    case "Foundations":
      return [["foundations", A2UI_FOUNDATIONS]];
    case "Primitives":
      return [["primitives", A2UI_PRIMITIVES]];
    case "Components":
      return [["components", A2UI_COMPONENTS]];
    case "Catalog":
      return A2UI_CATALOG;
    case "Charts":
      return [["charts", A2UI_CHARTS]];
    case "Patterns":
      return Object.entries(A2UI_PATTERNS).map(([n, m]) => [`pattern-${n}`, m]);
    case "App":
      return [["app", A2UI_APP]];
    case "Decisions":
      return [[DECISIONS_SURFACE, A2UI_DECISIONS]];
    case "Accessibility":
      return [["a11y", A2UI_ACCESSIBILITY]];
  }
}
