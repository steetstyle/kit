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
  LabelList,
  Line,
  LineChart,
  movingAverage,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ReferenceLine,
  RetentionGrid,
  Scatter,
  ScatterChart,
  Sparkline,
  XAxis,
  YAxis,
} from "@kit/ui";
import type { WebCaseSet } from "../../shared/catalog";
import {
  CHANNELS,
  channelConfig,
  DEPTH,
  depthConfig,
  FUNNEL,
  FUNNEL_STEPS,
  funnelConfig,
  KPIS,
  LIFECYCLE,
  lifecycleConfig,
  maConfig,
  MONTHLY,
  monthlyConfig,
  ORDERS,
  ordersConfig,
  PRICES,
  pricesConfig,
  RETENTION,
  RETENTION_PERIODS,
  SKILLS,
  skillsConfig,
} from "../../shared/chart-demo";

// Charts: one family per case. Colours are the chart-* roles (chart-up / chart-down for prices), so every theme and
// mode recolours them. The native catalog shows the same cases.

const short = (v: string) => v.slice(0, 3);
const PRICES_MA = movingAverage(PRICES, "close", 3);

export const chart: WebCaseSet<"chart"> = {
  BarLine: () => (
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
  KPI: () => (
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
          locale="tr-TR"
        />
      ))}
      <div className="flex items-center gap-3 sm:col-span-2">
        <span className="text-body-md text-on-surface">Haftalık ziyaret</span>
        <Sparkline data={MONTHLY.map((m) => m.ziyaret)} aria-label="Haftalık ziyaret artıyor" />
      </div>
    </div>
  ),
  StackedArea: () => (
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
  HorizontalBar: () => (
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
  Composed: () => (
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
  Pie: () => (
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
  Radar: () => (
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
  Scatter: () => (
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
  Funnel: () => (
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
  Candles: () => (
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
  Depth: () => (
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
  DropOff: () => (
    <FunnelSteps
      steps={FUNNEL_STEPS}
      conversionLabel="dönüşüm"
      dropLabel="kişi ayrıldı"
      largestDropLabel="En büyük kayıp"
      className="w-full max-w-xl"
    />
  ),
  Retention: () => (
    <RetentionGrid cohorts={RETENTION} periods={RETENTION_PERIODS} cohortLabel="Kurulum haftası" sizeLabel="Kullanıcı" className="max-w-2xl" />
  ),
  Lifecycle: () => (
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
};
