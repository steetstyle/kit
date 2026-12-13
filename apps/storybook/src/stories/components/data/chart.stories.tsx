import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Candlestick,
  CartesianGrid,
  Cell,
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartStat,
  ChartTooltip,
  ChartTooltipContent,
  ComposedChart,
  Funnel,
  FunnelChart,
  FunnelSteps,
  movingAverage,
  RetentionGrid,
  LabelList,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ReferenceLine,
  Scatter,
  ScatterChart,
  Sparkline,
  XAxis,
  YAxis,
} from "@kit/ui";
import {
  CHANNELS,
  channelConfig,
  DEPTH,
  depthConfig,
  FUNNEL_STEPS,
  LIFECYCLE,
  lifecycleConfig,
  maConfig,
  RETENTION,
  RETENTION_PERIODS,
  FUNNEL,
  funnelConfig,
  KPIS,
  MONTHLY,
  monthlyConfig,
  ORDERS,
  ordersConfig,
  PRICES,
  pricesConfig,
  SKILLS,
  skillsConfig,
} from "@kit/examples/data";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";

/**
 * Charts: one family per story. Colours are the chart-* roles (chart-up / chart-down for prices), so every theme and
 * mode recolours them; run the stories in dark mode from the toolbar. The same names render on native.
 */
const meta = { title: "Components/Data/Chart" } satisfies Meta;
export default meta;

const short = (v: string) => v.slice(0, 3);

/** Every chart draws something: waits for Recharts to measure the container and paint. */
const painted = (el: HTMLElement, selector: string) =>
  // kit-allow: DOM query selector, not a class
  waitFor(() => expect(el.querySelectorAll(selector).length).toBeGreaterThan(0));

/** The colour a token role has in the current theme and mode, as the browser computes it. */
function roleColor(el: HTMLElement, role: string) {
  const probe = document.createElement("span");
  probe.style.color = `var(--kit-${role})`;
  el.appendChild(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}
/** Marks are drawn in their role's colour (a missing variable would paint them black). */
const filledWith = (el: HTMLElement, selector: string, role: string, attr: "fill" | "stroke" = "fill") =>
  waitFor(() => {
    // kit-allow: DOM query selector, not a class
    const mark = el.querySelector(selector) as SVGElement | null;
    expect(mark).not.toBeNull();
    expect(getComputedStyle(mark!)[attr]).toBe(roleColor(el, role));
  });

/** Every chart type on one page; each type also has its own story below. */
export const Overview: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-10">
      {CASES.map(([label, story]) => (
        <div key={label} role="group" aria-label={label} className="flex flex-col gap-3">
          <h2 className="text-label text-on-surface-subtle">{label}</h2>
          <Case story={story} />
        </div>
      ))}
    </div>
  ),
};

export const BarLine: StoryObj = {
  name: "Bar and line",
  render: () => (
    <div className="grid max-w-3xl gap-8 sm:grid-cols-2">
      <ChartContainer config={monthlyConfig} className="h-56 w-full" role="img" aria-label="Aylık satış ve iade, sütun grafik">
        <BarChart data={MONTHLY} accessibilityLayer>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={short} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="satis" fill="var(--color-satis)" radius={4} />
          <Bar dataKey="iade" fill="var(--color-iade)" radius={4} />
        </BarChart>
      </ChartContainer>
      <ChartContainer config={monthlyConfig} className="h-56 w-full" role="img" aria-label="Aylık satış, çizgi grafik">
        <LineChart data={MONTHLY} accessibilityLayer>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={short} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line dataKey="satis" type="monotone" stroke="var(--color-satis)" strokeWidth={2} dot={false} />
          <Line dataKey="hedef" type="linear" stroke="var(--color-hedef)" strokeWidth={2} strokeDasharray="4 4" dot={false} />
        </LineChart>
      </ChartContainer>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img", { name: /sütun grafik/ })).toBeVisible();
    await filledWith(canvasElement, ".recharts-bar-rectangle path", "chart-1");
  },
};

export const Analytics: StoryObj = {
  name: "KPI cards",
  render: () => (
    <div className="grid max-w-4xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {KPIS.map((k) => (
        <ChartStat
          key={k.label}
          label={k.label}
          value={k.value}
          delta={k.delta}
          deltaLabel="geçen aya göre"
          trend={k.trend}
          increaseLabel="Artış"
          decreaseLabel="Düşüş"
        />
      ))}
      <div className="flex items-center gap-3 sm:col-span-2">
        <span className="text-body-md text-on-surface">Haftalık ziyaret</span>
        <Sparkline data={MONTHLY.map((m) => m.ziyaret)} aria-label="Haftalık ziyaret artıyor" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("₺184.320")).toBeVisible();
    // The direction is in words for screen readers, not only in colour.
    await expect(canvas.getAllByText("Artış")).toHaveLength(2);
    await expect(canvas.getAllByText("Düşüş")).toHaveLength(2);
    await expect(canvas.getByRole("img", { name: "Haftalık ziyaret artıyor" })).toBeVisible();
    // kit-allow: DOM query selector, not a class
    await filledWith(canvasElement, '[data-slot="sparkline"] path:last-child', "chart-up", "stroke");
  },
};

export const StackedArea: StoryObj = {
  name: "Stacked area",
  render: () => (
    <ChartContainer config={monthlyConfig} className="h-64 w-full max-w-2xl" role="img" aria-label="Satış ve iade, yığılmış alan grafik">
      <AreaChart data={MONTHLY} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={short} />
        <YAxis tickLine={false} axisLine={false} width={32} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Area dataKey="iade" type="monotone" stackId="a" fill="var(--color-iade)" stroke="var(--color-iade)" fillOpacity={0.3} />
        <Area dataKey="satis" type="monotone" stackId="a" fill="var(--color-satis)" stroke="var(--color-satis)" fillOpacity={0.3} />
      </AreaChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-area-area"),
};

export const HorizontalBars: StoryObj = {
  name: "Horizontal bar",
  render: () => (
    <ChartContainer config={monthlyConfig} className="h-64 w-full max-w-2xl" role="img" aria-label="Aylara göre satış ve iade, yatay yığılmış çubuk">
      <BarChart data={MONTHLY} layout="vertical" accessibilityLayer>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" hide />
        <YAxis type="category" dataKey="ay" tickLine={false} axisLine={false} width={64} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="satis" stackId="a" fill="var(--color-satis)" />
        <Bar dataKey="iade" stackId="a" fill="var(--color-iade)" radius={4} />
      </BarChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-bar-rectangle"),
};

export const Composed: StoryObj = {
  name: "Composed",
  render: () => (
    <ChartContainer config={monthlyConfig} className="h-64 w-full max-w-2xl" role="img" aria-label="Satış ve hedef, karma grafik">
      <ComposedChart data={MONTHLY} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={short} />
        <YAxis tickLine={false} axisLine={false} width={32} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="satis" fill="var(--color-satis)" radius={4} />
        <Line dataKey="hedef" type="monotone" stroke="var(--color-hedef)" strokeWidth={2} dot={false} />
        <ReferenceLine y={250} strokeDasharray="4 4" label="Yıllık hedef" />
      </ComposedChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-reference-line"),
};

export const Donut: StoryObj = {
  name: "Pie",
  render: () => (
    <div className="grid max-w-2xl gap-8 sm:grid-cols-2">
      {[0, 56].map((inner) => (
        <ChartContainer key={inner} config={channelConfig} className="h-64 w-full" role="img" aria-label={inner ? "Satış kanalları, halka grafik" : "Satış kanalları, pasta grafik"}>
          <PieChart accessibilityLayer>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Pie data={CHANNELS} dataKey="pay" nameKey="kanal" innerRadius={inner} paddingAngle={inner ? 2 : 0}>
              {CHANNELS.map((c) => (
                <Cell key={c.kanal} fill={`var(--color-${c.kanal})`} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await filledWith(canvasElement, ".recharts-sector", "chart-1");
    // The legend names each slice after its channel.
    await waitFor(() => expect(within(canvasElement).getAllByText("Mağaza")).toHaveLength(2));
  },
};

export const RadarStory: StoryObj = {
  name: "Radar",
  render: () => (
    <ChartContainer config={skillsConfig} className="h-72 w-full max-w-md" role="img" aria-label="Destek ekipleri, radar grafik">
      <RadarChart data={SKILLS} accessibilityLayer>
        <PolarGrid />
        <PolarAngleAxis dataKey="olcu" />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Radar dataKey="ekipA" fill="var(--color-ekipA)" stroke="var(--color-ekipA)" fillOpacity={0.3} />
        <Radar dataKey="ekipB" fill="var(--color-ekipB)" stroke="var(--color-ekipB)" fillOpacity={0.3} />
      </RadarChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-radar-polygon"),
};

export const ScatterStory: StoryObj = {
  name: "Scatter",
  render: () => (
    <ChartContainer config={ordersConfig} className="h-64 w-full max-w-2xl" role="img" aria-label="Sepet tutarı ve teslim süresi, saçılım grafik">
      <ScatterChart accessibilityLayer>
        <CartesianGrid />
        <XAxis type="number" dataKey="sepet" name="Sepet (₺)" tickLine={false} />
        <YAxis type="number" dataKey="sure" name="Teslim (gün)" tickLine={false} width={32} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Scatter name="Sipariş" data={ORDERS} fill="var(--color-siparis)" />
      </ScatterChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-scatter-symbol"),
};

export const FunnelStory: StoryObj = {
  name: "Funnel",
  render: () => (
    <ChartContainer config={funnelConfig} className="h-72 w-full max-w-xl" role="img" aria-label="Satın alma hunisi: ziyaretten siparişe">
      <FunnelChart accessibilityLayer>
        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
        <Funnel data={FUNNEL} dataKey="kisi" nameKey="adim" isAnimationActive={false}>
          {FUNNEL.map((f) => (
            <Cell key={f.adim} fill={`var(--color-${f.adim})`} />
          ))}
          <LabelList position="right" dataKey="adim" formatter={(v: unknown) => String((funnelConfig as ChartConfig)[String(v)]?.label ?? v)} />
        </Funnel>
      </FunnelChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => filledWith(canvasElement, ".recharts-funnel-trapezoid path", "chart-1"),
};

const PRICES_MA = movingAverage(PRICES, "close", 3);

export const Trading: StoryObj = {
  name: "Candles",
  render: () => (
    <div className="flex max-w-3xl flex-col gap-2">
      <ChartContainer config={{ ...pricesConfig, ...maConfig }} className="h-72 w-full" role="img" aria-label="KITAŞ hisse fiyatı, mum grafik ve 3 günlük ortalama">
        <ComposedChart data={PRICES_MA} accessibilityLayer>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="gun" tickLine={false} axisLine={false} />
          <YAxis domain={["auto", "auto"]} orientation="right" tickLine={false} axisLine={false} width={40} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Candlestick />
          <Line dataKey="closeOrt" stroke="var(--color-closeOrt)" strokeWidth={2} dot={false} connectNulls />
          <ReferenceLine y={42.5} strokeDasharray="4 4" label="Ortalama ₺42,5" />
        </ComposedChart>
      </ChartContainer>
      <ChartContainer config={pricesConfig} className="h-20 w-full" role="img" aria-label="Günlük işlem hacmi">
        <BarChart data={PRICES} accessibilityLayer>
          <XAxis dataKey="gun" hide />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="hacim" fill="var(--color-hacim)" radius={2} />
        </BarChart>
      </ChartContainer>
    </div>
  ),
  play: async ({ canvasElement }) => {
    // kit-allow: DOM query selector, not a class
    await waitFor(() => expect(canvasElement.querySelectorAll('[data-slot="candle"]').length).toBe(PRICES.length));
    // kit-allow: DOM query selector, not a class
    const ups = canvasElement.querySelectorAll('[data-slot="candle"][data-direction="up"]').length;
    await expect(ups).toBe(PRICES.filter((p) => p.close >= p.open).length);
    // kit-allow: DOM query selector, not a class
    await filledWith(canvasElement, '[data-slot="candle"][data-direction="up"] rect', "chart-up");
    // kit-allow: DOM query selector, not a class
    await filledWith(canvasElement, '[data-slot="candle"][data-direction="down"] rect', "chart-down");
    // The moving average starts on day 3: (41,8 + 40,4 + 41,6) / 3 on day 4 is 41,27.
    await expect(PRICES_MA[1]!.closeOrt).toBeUndefined();
    await expect(PRICES_MA[3]!.closeOrt).toBe(41.27);
    await filledWith(canvasElement, ".recharts-line-curve", "chart-4", "stroke");
  },
};

export const OrderBookDepth: StoryObj = {
  name: "Depth",
  render: () => (
    <ChartContainer config={depthConfig} className="h-64 w-full max-w-2xl" role="img" aria-label="Emir defteri derinliği: alış ve satış">
      <AreaChart data={DEPTH} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="fiyat" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} width={40} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Area dataKey="alis" type="step" fill="var(--color-alis)" stroke="var(--color-alis)" fillOpacity={0.25} />
        <Area dataKey="satis" type="step" fill="var(--color-satis)" stroke="var(--color-satis)" fillOpacity={0.25} />
      </AreaChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    await filledWith(canvasElement, ".recharts-area-curve", "chart-up", "stroke");
    await waitFor(() => expect(within(canvasElement).getByText("Satış")).toBeVisible());
  },
};

export const FunnelConversion: StoryObj = {
  name: "Drop-off",
  render: () => (
    <FunnelSteps
      steps={FUNNEL_STEPS}
      conversionLabel="dönüşüm"
      dropLabel="kişi ayrıldı"
      largestDropLabel="En büyük kayıp"
      className="w-full max-w-xl"
    />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const meters = c.getAllByRole("meter");
    await expect(meters).toHaveLength(5);
    // Ürün sayfası: 6420 of 12840 is half.
    await expect(meters[1]).toHaveAttribute("aria-valuenow", "50");
    // The largest absolute loss is Ziyaret → Ürün sayfası (6420), marked in words.
    await expect(c.getByText(/6\.420 kişi ayrıldı .*En büyük kayıp/)).toBeVisible();
  },
};

export const Retention: StoryObj = {
  name: "Retention",
  render: () => (
    <RetentionGrid cohorts={RETENTION} periods={RETENTION_PERIODS} cohortLabel="Kurulum haftası" sizeLabel="Kullanıcı" className="max-w-2xl" />
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("columnheader", { name: "Hafta 4" })).toBeVisible();
    await expect(c.getAllByRole("row")).toHaveLength(RETENTION.length + 1);
    await expect(c.getByRole("rowheader", { name: "11 Kas" })).toBeVisible();
  },
};

export const Lifecycle: StoryObj = {
  name: "Lifecycle",
  render: () => (
    <ChartContainer config={lifecycleConfig} className="h-72 w-full max-w-2xl" role="img" aria-label="Haftalık kullanıcı yaşam döngüsü">
      <BarChart data={LIFECYCLE} stackOffset="sign" accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="hafta" tickLine={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} width={44} />
        <ReferenceLine y={0} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="yeni" stackId="a" fill="var(--color-yeni)" />
        <Bar dataKey="geriDonen" stackId="a" fill="var(--color-geriDonen)" />
        <Bar dataKey="uyanan" stackId="a" fill="var(--color-uyanan)" />
        <Bar dataKey="kaybedilen" stackId="a" fill="var(--color-kaybedilen)" />
      </BarChart>
    </ChartContainer>
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(within(canvasElement).getByText("Kaybedilen")).toBeVisible());
    await filledWith(canvasElement, ".recharts-bar-rectangle path", "chart-1");
  },
};

const CASES: [string, StoryObj][] = [
  ["Bar and line", BarLine],
  ["KPI cards", Analytics],
  ["Stacked area", StackedArea],
  ["Horizontal bar", HorizontalBars],
  ["Composed", Composed],
  ["Pie", Donut],
  ["Radar", RadarStory],
  ["Scatter", ScatterStory],
  ["Funnel", FunnelStory],
  ["Candles", Trading],
  ["Depth", OrderBookDepth],
  ["Drop-off", FunnelConversion],
  ["Retention", Retention],
  ["Lifecycle", Lifecycle],
];

/** Renders a story as its own component, so its hooks belong to it. */
function Case({ story }: { story: StoryObj }) {
  return <>{story.render?.({}, {} as never)}</>;
}
