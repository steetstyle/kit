// Synthetic chart data shared by the web and native examples and the stories (Turkish sample content).
// Shared by web and native, so it imports neither package: this is the shape both charts' `config` accepts.
type ChartConfig = Record<string, { label?: string; color?: `chart-${string}` }>;

export const MONTHLY = [
  { ay: "Temmuz", satis: 142, iade: 21, hedef: 150, ziyaret: 3120 },
  { ay: "Ağustos", satis: 186, iade: 30, hedef: 160, ziyaret: 3480 },
  { ay: "Eylül", satis: 305, iade: 42, hedef: 220, ziyaret: 4210 },
  { ay: "Ekim", satis: 237, iade: 35, hedef: 240, ziyaret: 3990 },
  { ay: "Kasım", satis: 273, iade: 28, hedef: 250, ziyaret: 4405 },
  { ay: "Aralık", satis: 309, iade: 33, hedef: 260, ziyaret: 4870 },
];
export const monthlyConfig = {
  satis: { label: "Satış", color: "chart-1" },
  iade: { label: "İade", color: "chart-2" },
  hedef: { label: "Hedef", color: "chart-4" },
} satisfies ChartConfig;

export const CHANNELS = [
  { kanal: "web", pay: 46 },
  { kanal: "magaza", pay: 28 },
  { kanal: "uygulama", pay: 18 },
  { kanal: "telefon", pay: 8 },
];
export const channelConfig = {
  web: { label: "Web", color: "chart-1" },
  magaza: { label: "Mağaza", color: "chart-2" },
  uygulama: { label: "Uygulama", color: "chart-3" },
  telefon: { label: "Telefon", color: "chart-4" },
} satisfies ChartConfig;

export const FUNNEL = [
  { adim: "ziyaret", kisi: 12840 },
  { adim: "urun", kisi: 6420 },
  { adim: "sepet", kisi: 2310 },
  { adim: "odeme", kisi: 1180 },
  { adim: "siparis", kisi: 964 },
];
export const funnelConfig = {
  ziyaret: { label: "Ziyaret", color: "chart-1" },
  urun: { label: "Ürün sayfası", color: "chart-2" },
  sepet: { label: "Sepet", color: "chart-3" },
  odeme: { label: "Ödeme", color: "chart-4" },
  siparis: { label: "Sipariş", color: "chart-5" },
} satisfies ChartConfig;

export const SKILLS = [
  { olcu: "Hız", ekipA: 82, ekipB: 64 },
  { olcu: "Doğruluk", ekipA: 74, ekipB: 88 },
  { olcu: "Memnuniyet", ekipA: 91, ekipB: 79 },
  { olcu: "Çözüm", ekipA: 68, ekipB: 72 },
  { olcu: "İlk yanıt", ekipA: 77, ekipB: 58 },
];
export const skillsConfig = { ekipA: { label: "İzmir ekibi", color: "chart-1" }, ekipB: { label: "Ankara ekibi", color: "chart-2" } } satisfies ChartConfig;

/** Basket size against delivery time per order: a scatter of two numeric measures. */
export const ORDERS = Array.from({ length: 24 }, (_, i) => ({ sepet: 80 + ((i * 37) % 420), sure: 1 + ((i * 7) % 9) + (i % 3) * 0.5 }));
export const ordersConfig = { siparis: { label: "Sipariş", color: "chart-3" } } satisfies ChartConfig;

/** Daily prices (₺) of a synthetic share, with volume in thousands. */
export const PRICES = [
  { gun: "1 Ara", open: 41.2, high: 42.8, low: 40.6, close: 42.3, hacim: 820 },
  { gun: "2 Ara", open: 42.3, high: 43.1, low: 41.5, close: 41.8, hacim: 760 },
  { gun: "3 Ara", open: 41.8, high: 42.2, low: 40.1, close: 40.4, hacim: 1040 },
  { gun: "4 Ara", open: 40.4, high: 41.9, low: 40.2, close: 41.6, hacim: 910 },
  { gun: "5 Ara", open: 41.6, high: 43.4, low: 41.3, close: 43.1, hacim: 1230 },
  { gun: "8 Ara", open: 43.1, high: 44.6, low: 42.9, close: 44.2, hacim: 1380 },
  { gun: "9 Ara", open: 44.2, high: 44.5, low: 42.7, close: 43.0, hacim: 990 },
  { gun: "10 Ara", open: 43.0, high: 43.8, low: 42.2, close: 43.5, hacim: 870 },
];
export const pricesConfig = {
  open: { label: "Açılış" },
  high: { label: "En yüksek" },
  low: { label: "En düşük" },
  close: { label: "Kapanış" },
  hacim: { label: "Hacim (bin)", color: "chart-1" },
  "chart-up": { label: "Yükselen" },
  "chart-down": { label: "Düşen" },
} satisfies ChartConfig;

export const KPIS = [
  { label: "Ciro", value: "₺184.320", delta: 12.4, trend: [120, 132, 128, 141, 150, 162, 184] },
  { label: "Sipariş", value: "1.294", delta: 4.1, trend: [1100, 1180, 1150, 1210, 1240, 1270, 1294] },
  { label: "İade oranı", value: "%3,2", delta: -0.8, trend: [4.4, 4.1, 3.9, 3.8, 3.5, 3.4, 3.2] },
  { label: "Dönüşüm", value: "%7,5", delta: -1.6, trend: [8.4, 8.1, 8.3, 7.9, 7.7, 7.6, 7.5] },
];

/** Checkout funnel as plain steps, for FunnelSteps. */
export const FUNNEL_STEPS = FUNNEL.map((f) => ({ label: funnelConfig[f.adim as keyof typeof funnelConfig].label, value: f.kisi }));

/** Weekly install cohorts: share of users still active (%) after 0–4 weeks; later weeks have not happened yet. */
export const RETENTION_PERIODS = ["Hafta 0", "Hafta 1", "Hafta 2", "Hafta 3", "Hafta 4"];
export const RETENTION = [
  { label: "4 Kas", size: 1240, values: [100, 42, 31, 26, 23] },
  { label: "11 Kas", size: 1385, values: [100, 45, 33, 28, null] },
  { label: "18 Kas", size: 1172, values: [100, 39, 29, null, null] },
  { label: "25 Kas", size: 1460, values: [100, 47, null, null, null] },
  { label: "2 Ara", size: 1518, values: [100, null, null, null, null] },
];

/** Active users by lifecycle per week: new, returning and resurrecting add up; dormant users count below zero. */
export const LIFECYCLE = [
  { hafta: "1. hafta", yeni: 420, geriDonen: 1180, uyanan: 96, kaybedilen: -310 },
  { hafta: "2. hafta", yeni: 465, geriDonen: 1240, uyanan: 88, kaybedilen: -342 },
  { hafta: "3. hafta", yeni: 398, geriDonen: 1275, uyanan: 121, kaybedilen: -298 },
  { hafta: "4. hafta", yeni: 512, geriDonen: 1302, uyanan: 104, kaybedilen: -365 },
  { hafta: "5. hafta", yeni: 488, geriDonen: 1356, uyanan: 117, kaybedilen: -331 },
];
export const lifecycleConfig = {
  yeni: { label: "Yeni", color: "chart-1" },
  geriDonen: { label: "Geri dönen", color: "chart-3" },
  uyanan: { label: "Yeniden gelen", color: "chart-4" },
  kaybedilen: { label: "Kaybedilen", color: "chart-2" },
} satisfies ChartConfig;

/** Cumulative order book around a ₺43,50 mid price: bids (alış) left of it, asks (satış) right of it, in thousand shares. */
export const DEPTH = [
  { fiyat: "43,00", alis: 182, satis: 0 },
  { fiyat: "43,10", alis: 141, satis: 0 },
  { fiyat: "43,20", alis: 104, satis: 0 },
  { fiyat: "43,30", alis: 66, satis: 0 },
  { fiyat: "43,40", alis: 28, satis: 0 },
  { fiyat: "43,60", alis: 0, satis: 34 },
  { fiyat: "43,70", alis: 0, satis: 71 },
  { fiyat: "43,80", alis: 0, satis: 118 },
  { fiyat: "43,90", alis: 0, satis: 152 },
  { fiyat: "44,00", alis: 0, satis: 199 },
];
export const depthConfig = { alis: { label: "Alış", color: "chart-up" }, satis: { label: "Satış", color: "chart-down" } } satisfies ChartConfig;
export const maConfig = { closeOrt: { label: "3 günlük ortalama", color: "chart-4" } } satisfies ChartConfig;
