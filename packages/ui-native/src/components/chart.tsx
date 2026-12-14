import { themes } from "@kit/tokens/native/themes";
import * as React from "react";
import { type LayoutChangeEvent, Platform, Pressable, ScrollView, View } from "react-native";
import Svg, { Circle, G, Line as SvgLine, Path, Polygon, Rect, Text as SvgText } from "react-native-svg";
import { cn, focusRing } from "../lib/utils";
import { Text } from "./text";
import { useTheme } from "./theme-provider";

/** Chart colours are token roles (chart-1 … chart-5, chart-up / chart-down for rising and falling values), never raw colours. */
export type ChartColor = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5" | "chart-up" | "chart-down";

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    icon?: React.ComponentType;
    color?: ChartColor;
  }
>;

interface ChartContextValue {
  config: ChartConfig;
  /** Resolves a role ("chart-1") or a `var(--color-<key>)` reference to the colour of the current theme and mode. */
  resolve: (value: string | undefined) => string;
}

const ChartContext = React.createContext<ChartContextValue | null>(null);

function useChart() {
  const ctx = React.useContext(ChartContext);
  if (!ctx) throw new Error("Chart parts must be used inside <ChartContainer>.");
  return ctx;
}

/**
 * Wraps a chart: gives it a size and the token colours. Each series key in `config` can be used as
 * `var(--color-<key>)` in `fill` / `stroke`, exactly as on web. Give it a height (aspect-video or h-56).
 * Drawn with react-native-svg; the chart parts (BarChart, Bar, XAxis …) are the same names Recharts uses.
 */
export function ChartContainer({ config, className, children, ...props }: React.ComponentProps<typeof View> & { config: ChartConfig }) {
  const { theme, resolvedMode } = useTheme();
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null);
  const vars = themes[theme][resolvedMode] as Record<string, string>;
  const role = (name: string) => {
    const triplet = vars[`--kit-${name}`];
    // kit-allow: SVG props need a concrete colour; the value is the active theme's token
    return triplet ? `rgb(${triplet.trim().split(/\s+/).join(",")})` : name;
  };
  const resolve = React.useCallback(
    (value: string | undefined) => {
      if (!value) return role("on-surface");
      const ref = /^var\(--color-([\w-]+)\)$/.exec(value);
      if (!ref) return role(value);
      const key = ref[1];
      return role(config[key]?.color ?? key);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config, vars],
  );
  return (
    <ChartContext.Provider value={{ config, resolve }}>
      <SizeContext.Provider value={size}>
        <View
          // 16:9 only without a height class: in React Native an aspect ratio beats the stretch, so "h-72" would set the
          // width to 288 × 16/9 and overflow a phone (CSS lets the height win instead).
          className={cn(!/(^|\s)h-/.test(className ?? "") && "aspect-video", "w-full", className)}
          onLayout={(e: LayoutChangeEvent) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
          {...props}
        >
          {size ? children : null}
        </View>
      </SizeContext.Provider>
    </ChartContext.Provider>
  );
}

const SizeContext = React.createContext<{ width: number; height: number } | null>(null);

type Payload = { dataKey?: string | number; name?: string | number; value?: number | string; color?: string };

/** Marks where the tooltip goes: `<ChartTooltip content={<ChartTooltipContent />} />`. Press a bar or point to open it. */
export function ChartTooltip(_props: { content?: React.ReactElement }) {
  return null;
}

/** Marks where the legend goes: `<ChartLegend content={<ChartLegendContent />} />`. */
export function ChartLegend(_props: { content?: React.ReactElement }) {
  return null;
}

export function ChartTooltipContent({
  active,
  payload,
  label,
  hideLabel = false,
  hideIndicator = false,
  className,
  formatter,
}: {
  active?: boolean;
  payload?: Payload[];
  label?: React.ReactNode;
  hideLabel?: boolean;
  hideIndicator?: boolean;
  className?: string;
  formatter?: (value: number | string, name: string) => React.ReactNode;
}) {
  const { config } = useChart();
  if (!active || !payload?.length) return null;
  return (
    <View className={cn("min-w-32 gap-1.5 rounded-md bg-surface-popover px-2.5 py-1.5 shadow-overlay", className)}>
      {!hideLabel && label != null ? <Text variant="label">{label}</Text> : null}
      {payload.map((item) => {
        // A pie slice or funnel stage is named by its nameKey value ("web"), not by the shared dataKey ("pay").
        const key = [item.name, item.dataKey].map((k) => (k == null ? undefined : String(k))).find((k) => k && k in config) ?? String(item.dataKey ?? item.name ?? "value");
        const name = String(config[key]?.label ?? item.name ?? key);
        return (
          <View key={key} className="flex-row items-center gap-2">
            {!hideIndicator ? <View className="size-2.5 rounded-xs" style={{ backgroundColor: item.color }} /> : null}
            <Text variant="caption" className="text-on-surface-subtle">
              {name}
            </Text>
            {item.value != null ? (
              <Text variant="label" className="ml-auto">
                {formatter ? formatter(item.value, name) : typeof item.value === "number" ? item.value.toLocaleString() : item.value}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

export function ChartLegendContent({ payload, className, hideIcon = false }: { payload?: Payload[]; className?: string; hideIcon?: boolean }) {
  const { config } = useChart();
  if (!payload?.length) return null;
  return (
    <View className={cn("flex-row items-center justify-center gap-4 pt-3", className)}>
      {payload.map((item) => {
        const key = [item.value, item.dataKey].map((k) => (k == null ? undefined : String(k))).find((k) => k && k in config) ?? String(item.dataKey ?? item.value ?? "value");
        const entry = config[key];
        const Icon = entry?.icon;
        return (
          <View key={key} className="flex-row items-center gap-1.5">
            {Icon && !hideIcon ? <Icon /> : <View className="size-2.5 rounded-xs" style={{ backgroundColor: item.color }} />}
            <Text variant="caption" className="text-on-surface-subtle">
              {entry?.label ?? key}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// Parts that only describe the chart; the chart types read their props (the same props Recharts takes on web).
type Stroke = { stroke?: string; strokeWidth?: number; strokeDasharray?: string };
export function CartesianGrid(_props: { vertical?: boolean; horizontal?: boolean }) {
  return null;
}
export function XAxis(_props: {
  dataKey?: string;
  type?: "category" | "number";
  tickLine?: boolean;
  axisLine?: boolean;
  hide?: boolean;
  tickFormatter?: (value: any, index: number) => string;
}) {
  return null;
}
export function YAxis(_props: {
  dataKey?: string;
  type?: "category" | "number";
  /** [min, max]; "auto" fits the data (prices), a number fixes the end. Default [0, nice max]. */
  domain?: [number | "auto", number | "auto"];
  tickLine?: boolean;
  axisLine?: boolean;
  hide?: boolean;
  width?: number;
  orientation?: "left" | "right";
  tickFormatter?: (value: any, index: number) => string;
}) {
  return null;
}
export function Bar(_props: { dataKey: string; fill?: string; radius?: number; stackId?: string }) {
  return null;
}
export function Line(_props: { dataKey: string; stroke?: string; strokeWidth?: number; type?: "monotone" | "linear" | "step"; dot?: boolean; strokeDasharray?: string }) {
  return null;
}
export function Area(_props: { dataKey: string; fill?: string; stroke?: string; fillOpacity?: number; stackId?: string; type?: "monotone" | "linear" | "step" }) {
  return null;
}
export function Scatter(_props: { data?: Datum[]; fill?: string; name?: string }) {
  return null;
}
export function ReferenceLine(_props: Stroke & { y?: number; x?: string | number; label?: string }) {
  return null;
}
export function Cell(_props: { fill?: string }) {
  return null;
}
export function LabelList(_props: { dataKey?: string; position?: "right" | "center" | "inside" | "top" }) {
  return null;
}
export function PolarGrid(_props: Record<string, never>) {
  return null;
}
export function PolarAngleAxis(_props: { dataKey: string }) {
  return null;
}
export function Radar(_props: { dataKey: string; fill?: string; stroke?: string; fillOpacity?: number }) {
  return null;
}
export function Pie(_props: {
  data: Datum[];
  dataKey: string;
  nameKey?: string;
  innerRadius?: number | string;
  outerRadius?: number | string;
  paddingAngle?: number;
  children?: React.ReactNode;
}) {
  return null;
}
export function Funnel(_props: { data: Datum[]; dataKey: string; nameKey?: string; children?: React.ReactNode }) {
  return null;
}
/** OHLC candles (see web): wick from low to high, body from open to close, chart-up when it closed higher. */
export function Candlestick(_props: { open?: string; high?: string; low?: string; close?: string; upColor?: ChartColor; downColor?: ChartColor }) {
  return null;
}

type Datum = Record<string, string | number | null | undefined>;

interface CartesianProps {
  data?: Datum[];
  /** "vertical" lays the categories down the side (horizontal bars), as in Recharts. */
  layout?: "horizontal" | "vertical";
  /** Accepted for the same API as web; the chart is always exposed as one labelled group with a press target per category. */
  accessibilityLayer?: boolean;
  /** Accepted for the same API as web: stacks always grow up from zero for positive values and down for negative ones. */
  stackOffset?: "sign";
  children?: React.ReactNode;
}

const PAD = { top: 8, right: 8, bottom: 26, left: 8 };

function niceMax(v: number) {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

const num = (v: unknown) => Number(v) || 0;
const fmt = (v: number) => (Math.abs(v) >= 1000 ? v.toLocaleString() : String(Math.round(v * 100) / 100));

function curve(pts: (readonly [number, number])[], type?: string) {
  return pts
    .map(([px, py], i) => {
      if (i === 0) return `M${px},${py}`;
      const [qx, qy] = pts[i - 1]!;
      if (type === "linear") return `L${px},${py}`;
      if (type === "step") return `L${px},${qy} L${px},${py}`;
      return `C${(qx + px) / 2},${qy} ${(qx + px) / 2},${py} ${px},${py}`;
    })
    .join(" ");
}

function partsOf(children: React.ReactNode) {
  const parts = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<any>[];
  return <P,>(t: unknown) => parts.filter((p) => p.type === t).map((p) => p.props as P);
}

function Cartesian({ data = [], children, layout = "horizontal" }: CartesianProps) {
  const { config, resolve } = useChart();
  const size = React.useContext(SizeContext);
  const [active, setActive] = React.useState<number | null>(null);
  if (!size) return null;

  const of = partsOf(children);
  const xAxis = of<React.ComponentProps<typeof XAxis>>(XAxis)[0];
  const yAxis = of<React.ComponentProps<typeof YAxis>>(YAxis)[0];
  const grid = of<React.ComponentProps<typeof CartesianGrid>>(CartesianGrid)[0];
  const tooltip = of<{ content?: React.ReactElement }>(ChartTooltip)[0]?.content;
  const legend = of<{ content?: React.ReactElement }>(ChartLegend)[0]?.content;
  const bars = of<React.ComponentProps<typeof Bar>>(Bar);
  const lines = of<React.ComponentProps<typeof Line>>(Line);
  const areas = of<React.ComponentProps<typeof Area>>(Area);
  const scatters = of<React.ComponentProps<typeof Scatter>>(Scatter);
  const candle = of<React.ComponentProps<typeof Candlestick>>(Candlestick)[0];
  const refs = of<React.ComponentProps<typeof ReferenceLine>>(ReferenceLine);
  const ck = { open: "open", high: "high", low: "low", close: "close", upColor: "chart-up", downColor: "chart-down", ...candle };
  const horizontalBars = layout === "vertical";
  const scatterMode = scatters.length > 0;
  const points: Datum[] = scatterMode ? scatters.flatMap((sc) => sc.data ?? data) : data;

  // Stacked series add up per category; the stack's running total is the base of the next segment. Positive and
  // negative values keep separate totals, so a negative series hangs below zero (Recharts stackOffset="sign").
  const stackBase = new Map<string, number[]>();
  const base = (stackId: string | undefined, key: string, i: number, v: number) => {
    if (!stackId) return [0, v] as const;
    stackId = `${stackId}:${v < 0 ? "-" : "+"}`;
    const arr = stackBase.get(stackId) ?? data.map(() => 0);
    const from = arr[i]!;
    arr[i] = from + v;
    stackBase.set(stackId, arr);
    return [from, from + v] as const;
  };
  const stacked = new Map<string, (readonly [number, number])[]>();
  for (const s of [...bars, ...areas]) stacked.set(s.dataKey, data.map((d, i) => base(s.stackId, s.dataKey, i, num(d[s.dataKey]))));

  const yKey = yAxis?.dataKey ?? "y";
  const xKey = xAxis?.dataKey ?? "x";
  const values = [
    ...[...stacked.values()].flatMap((arr) => arr.map(([, t]) => t)),
    ...lines.flatMap((l) => data.filter((d) => d[l.dataKey] != null).map((d) => num(d[l.dataKey]))),
    ...(candle ? data.flatMap((d) => [num(d[ck.low]), num(d[ck.high])]) : []),
    ...(scatterMode ? points.map((d) => num(d[yKey])) : []),
    ...refs.filter((r) => r.y != null).map((r) => r.y!),
  ];
  const auto = candle || yAxis?.domain?.[0] === "auto";
  const dataMin = Math.min(...values);
  const dataMax = Math.max(...values);
  const spread = dataMax - dataMin || 1;
  let lo = typeof yAxis?.domain?.[0] === "number" ? yAxis.domain[0] : auto ? dataMin - spread * 0.05 : Math.min(0, dataMin);
  let hi = typeof yAxis?.domain?.[1] === "number" ? yAxis.domain[1] : auto ? dataMax + spread * 0.05 : niceMax(dataMax);
  if (hi === lo) hi = lo + 1;
  // Values below zero (a lifecycle's dormant users): round both ends to a nice step so zero is a tick.
  let tickStep = 0;
  if (!auto && yAxis?.domain == null && dataMin < 0) {
    tickStep = niceMax((dataMax - dataMin) / 5);
    lo = Math.floor(dataMin / tickStep) * tickStep;
    hi = Math.ceil(dataMax / tickStep) * tickStep;
  }

  const legendHeight = legend ? 28 : 0;
  // Horizontal bars put the category names in a column on the left (Recharts' YAxis type="category"),
  // so they never sit on the bars; without a YAxis the column is still there.
  const yAxisW = horizontalBars ? (yAxis?.hide ? 0 : (yAxis?.width ?? 64)) : yAxis && !yAxis.hide ? (yAxis.width ?? 40) : 0;
  const right = yAxis?.orientation === "right";
  const left = PAD.left + (right ? 0 : yAxisW);
  const w = size.width;
  const h = size.height - legendHeight;
  const plotW = w - left - PAD.right - (right ? yAxisW : 0);
  const plotH = h - PAD.top - PAD.bottom;
  const count = Math.max(1, data.length);
  const band = (horizontalBars ? plotH : plotW) / count;
  // Value → pixel along the value axis, category index → centre of its band.
  const v2p = (v: number) => (horizontalBars ? left + ((v - lo) / (hi - lo)) * plotW : PAD.top + plotH - ((v - lo) / (hi - lo)) * plotH);
  const c2p = (i: number) => (horizontalBars ? PAD.top + band * i + band / 2 : left + band * i + band / 2);
  const xs = scatterMode ? points.map((d) => num(d[xKey])) : [];
  const xLo = Math.min(...xs, 0);
  const xHi = niceMax(Math.max(...xs, 1));
  const sx = (v: number) => left + ((v - xLo) / (xHi - xLo)) * plotW;
  const lineColor = resolve("line");
  const textColor = resolve("on-surface-subtle");

  // The category axis is X, or Y when the bars lie down.
  const catAxis = horizontalBars && yAxis?.dataKey ? yAxis : xAxis;
  const labelOf = (d: Datum | undefined, i: number) => {
    const raw = d && catAxis?.dataKey ? d[catAxis.dataKey] : i + 1;
    return catAxis?.tickFormatter ? catAxis.tickFormatter(raw, i) : String(raw);
  };
  const seriesKeys = [...bars, ...areas, ...lines].map((s) => s.dataKey);
  const colorOfKey = (key: string) => {
    const s = [...bars, ...areas].find((b) => b.dataKey === key) ?? lines.find((l) => l.dataKey === key);
    return resolve((s as { fill?: string; stroke?: string })?.fill ?? (s as { stroke?: string })?.stroke ?? `var(--color-${key})`);
  };
  const payload = (i: number): Payload[] => {
    const d = data[i]!;
    if (candle)
      return [ck.open, ck.high, ck.low, ck.close].map((k) => ({ dataKey: k, name: String(config[k]?.label ?? k), value: d[k] ?? "–", color: resolve(num(d[ck.close]) >= num(d[ck.open]) ? ck.upColor : ck.downColor) }));
    return seriesKeys.map((k) => ({ dataKey: k, name: String(config[k]?.label ?? k), value: d[k] ?? "–", color: colorOfKey(k) }));
  };
  const describe = (d: Datum, i: number) =>
    candle
      ? `${labelOf(d, i)}: ${[ck.open, ck.high, ck.low, ck.close].map((k) => `${config[k]?.label ?? k} ${d[k]}`).join(", ")}`
      : `${labelOf(d, i)}: ${seriesKeys.map((k) => `${config[k]?.label ?? k} ${d[k]}`).join(", ")}`;

  const groups = bars.reduce<string[]>((acc, b) => (acc.includes(b.stackId ?? b.dataKey) ? acc : [...acc, b.stackId ?? b.dataKey]), []);
  const barW = Math.min(40, (band * 0.7) / Math.max(1, groups.length));
  const ticks = tickStep
    ? Array.from({ length: Math.round((hi - lo) / tickStep) + 1 }, (_, k) => lo + k * tickStep)
    : [0, 0.25, 0.5, 0.75, 1].map((t) => lo + (hi - lo) * t);
  // Like Recharts, skip category labels that would touch: every k-th one, k from the widest label (11px text ≈ 6.5px a character).
  const widest = horizontalBars ? 0 : Math.max(0, ...data.map((d, i) => labelOf(d, i).length)) * 6.5 + 8;
  const labelEvery = Math.max(1, Math.ceil(widest / band));
  const yTick = (v: number, i: number) => (yAxis?.tickFormatter ? yAxis.tickFormatter(v, i) : fmt(v));

  return (
    <View role="group" aria-label={Object.values(config).map((c) => String(c.label ?? "")).join(", ")} className="flex-1">
      <View style={{ width: w, height: h }}>
        <Svg width={w} height={h} aria-hidden>
          {grid && grid.horizontal !== false && !horizontalBars
            ? ticks.map((t) => <SvgLine key={t} x1={left} x2={left + plotW} y1={v2p(t)} y2={v2p(t)} stroke={lineColor} strokeWidth={1} />)
            : null}
          {grid && horizontalBars && grid.vertical !== false
            ? ticks.map((t) => <SvgLine key={t} x1={v2p(t)} x2={v2p(t)} y1={PAD.top} y2={PAD.top + plotH} stroke={lineColor} strokeWidth={1} />)
            : null}
          {grid?.vertical === true && !horizontalBars
            ? data.map((_, i) => <SvgLine key={i} x1={c2p(i)} x2={c2p(i)} y1={PAD.top} y2={PAD.top + plotH} stroke={lineColor} strokeWidth={1} />)
            : null}
          {active !== null && !scatterMode ? (
            horizontalBars ? (
              <Rect x={left} y={PAD.top + band * active} width={plotW} height={band} fill={resolve("neutral-subtle")} />
            ) : (
              <Rect x={left + band * active} y={PAD.top} width={band} height={plotH} fill={resolve("neutral-subtle")} />
            )
          ) : null}
          {areas.map((a) => {
            const arr = stacked.get(a.dataKey)!;
            const top = arr.map(([, t], i) => [c2p(i), v2p(t)] as const);
            const bottom = arr.map(([b], i) => [c2p(i), v2p(b)] as const).reverse();
            const color = resolve(a.fill ?? a.stroke);
            const edge = curve(top, a.type);
            const back = curve(bottom, a.type).replace(/^M/, "L");
            return (
              <G key={a.dataKey}>
                <Path d={`${edge} ${back} Z`} fill={color} fillOpacity={a.fillOpacity ?? 0.3} />
                <Path d={edge} stroke={resolve(a.stroke ?? a.fill)} strokeWidth={2} fill="none" />
              </G>
            );
          })}
          {bars.map((b) => {
            const gi = groups.indexOf(b.stackId ?? b.dataKey);
            const color = resolve(b.fill);
            return stacked.get(b.dataKey)!.map(([from, to], i) => {
              const off = barW * gi - (barW * groups.length) / 2;
              if (horizontalBars) {
                const x0 = Math.min(v2p(from), v2p(to));
                const len = Math.abs(v2p(to) - v2p(from));
                return <Rect key={`${b.dataKey}-${i}`} x={x0} y={c2p(i) + off + 1} width={Math.max(0, len)} height={Math.max(1, barW - 2)} rx={Math.min(b.radius ?? 0, barW / 2, len)} fill={color} />;
              }
              const y0 = Math.min(v2p(to), v2p(from));
              const len = Math.abs(v2p(from) - v2p(to));
              return <Rect key={`${b.dataKey}-${i}`} x={c2p(i) + off + 1} y={y0} width={Math.max(1, barW - 2)} height={Math.max(0, len)} rx={Math.min(b.radius ?? 0, barW / 2, len)} fill={color} />;
            });
          })}
          {candle
            ? data.map((d, i) => {
                const up = num(d[ck.close]) >= num(d[ck.open]);
                const color = resolve(up ? ck.upColor : ck.downColor);
                const bodyW = Math.max(3, band * 0.6);
                const top = v2p(Math.max(num(d[ck.open]), num(d[ck.close])));
                const bottom = v2p(Math.min(num(d[ck.open]), num(d[ck.close])));
                return (
                  <G key={i}>
                    <SvgLine x1={c2p(i)} x2={c2p(i)} y1={v2p(num(d[ck.high]))} y2={v2p(num(d[ck.low]))} stroke={color} strokeWidth={1} />
                    <Rect x={c2p(i) - bodyW / 2} y={top} width={bodyW} height={Math.max(1, bottom - top)} rx={1} fill={color} />
                  </G>
                );
              })
            : null}
          {lines.map((l) => {
            // Rows without a value (a moving average's first days) are skipped, not drawn at zero.
            const at = data.flatMap((d, i) => (d[l.dataKey] == null ? [] : [i]));
            const pts = at.map((i) => [c2p(i), v2p(num(data[i]![l.dataKey]))] as const);
            const color = resolve(l.stroke);
            return (
              <G key={l.dataKey}>
                <Path d={curve(pts, l.type)} stroke={color} strokeWidth={l.strokeWidth ?? 2} strokeDasharray={l.strokeDasharray} fill="none" strokeLinecap="round" />
                {pts.map(([px, py], k) => (l.dot === false && active !== at[k] ? null : <Circle key={k} cx={px} cy={py} r={active === at[k] ? 4 : 3} fill={color} />))}
              </G>
            );
          })}
          {scatters.map((sc, si) =>
            (sc.data ?? data).map((d, i) => <Circle key={`${si}-${i}`} cx={sx(num(d[xKey]))} cy={v2p(num(d[yKey]))} r={4} fill={resolve(sc.fill)} fillOpacity={0.8} />),
          )}
          {refs.map((r, i) =>
            r.y != null ? (
              <G key={i}>
                <SvgLine x1={left} x2={left + plotW} y1={v2p(r.y)} y2={v2p(r.y)} stroke={resolve(r.stroke ?? "line-input")} strokeWidth={r.strokeWidth ?? 1} strokeDasharray={r.strokeDasharray ?? "4 4"} />
                {r.label ? (
                  <>
                    {/* A surface-coloured halo keeps the label readable where it crosses a bar or a candle. */}
                    <SvgText x={left + plotW - 2} y={v2p(r.y) - 4} fontSize={11} fill={resolve("surface-1")} stroke={resolve("surface-1")} strokeWidth={3} strokeLinejoin="round" textAnchor="end">
                      {r.label}
                    </SvgText>
                    <SvgText x={left + plotW - 2} y={v2p(r.y) - 4} fontSize={11} fill={textColor} textAnchor="end">
                      {r.label}
                    </SvgText>
                  </>
                ) : null}
              </G>
            ) : null,
          )}
          {xAxis?.axisLine === false || horizontalBars ? null : <SvgLine x1={left} x2={left + plotW} y1={PAD.top + plotH} y2={PAD.top + plotH} stroke={lineColor} strokeWidth={1} />}
          {yAxis && !yAxis.hide
            ? ticks.map((t, i) =>
                horizontalBars ? null : (
                  <SvgText key={t} x={right ? w - PAD.right : left - 6} y={v2p(t) + 4} fontSize={11} fill={textColor} textAnchor={right ? "end" : "end"}>
                    {yTick(t, i)}
                  </SvgText>
                ),
              )
            : null}
          {horizontalBars
            ? yAxis?.hide
              ? null
              : data.map((d, i) => (
                  <SvgText key={i} x={left - 6} y={c2p(i) + 4} fontSize={11} fill={textColor} textAnchor="end">
                    {labelOf(d, i)}
                  </SvgText>
                ))
            : xAxis?.hide
            ? null
            : scatterMode
              ? [0, 0.25, 0.5, 0.75, 1].map((t) => (
                  // The last tick sits on the plot's right edge: anchor it at its end so it stays inside.
                  <SvgText key={t} x={sx(xLo + (xHi - xLo) * t)} y={h - 8} fontSize={11} fill={textColor} textAnchor={t === 1 ? "end" : "middle"}>
                    {xAxis?.tickFormatter ? xAxis.tickFormatter(xLo + (xHi - xLo) * t, 0) : fmt(xLo + (xHi - xLo) * t)}
                  </SvgText>
                ))
              : data.map((d, i) =>
                  i % labelEvery === 0 ? (
                    <SvgText key={i} x={c2p(i)} y={h - 8} fontSize={11} fill={textColor} textAnchor="middle">
                      {labelOf(d, i)}
                    </SvgText>
                  ) : null,
                )}
        </Svg>
        {/* One press target per category (or point): works with touch, mouse and keyboard, and reads its values aloud. */}
        {scatterMode ? null : (
          <View className={cn("absolute", horizontalBars ? "flex-col" : "flex-row")} style={{ left, top: PAD.top, width: plotW, height: plotH }}>
            {data.map((d, i) => (
              <Pressable
                key={i}
                role="button"
                aria-label={describe(d, i)}
                aria-pressed={active === i}
                onPress={() => setActive((cur) => (cur === i ? null : i))}
                style={{ flex: 1 }}
              />
            ))}
          </View>
        )}
      </View>
      {tooltip && active !== null ? (
        <View pointerEvents="none" className="absolute top-0" style={{ left: Math.max(0, Math.min(w - 140, (horizontalBars ? left + plotW / 2 : c2p(active)) - 70)) }}>
          {React.cloneElement(tooltip as React.ReactElement<any>, { active: true, payload: payload(active), label: labelOf(data[active], active) })}
        </View>
      ) : null}
      {legend
        ? React.cloneElement(legend as React.ReactElement<any>, {
            payload: candle
              ? [ck.upColor, ck.downColor].map((c) => ({ dataKey: c, value: c, color: resolve(c) }))
              : scatterMode
                ? scatters.map((sc, i) => ({ dataKey: sc.name ?? String(i), value: sc.name ?? String(i), color: resolve(sc.fill) }))
                : seriesKeys.map((k) => ({ dataKey: k, value: k, color: colorOfKey(k) })),
          })
        : null}
    </View>
  );
}

export function BarChart(props: CartesianProps) {
  return <Cartesian {...props} />;
}
export function LineChart(props: CartesianProps) {
  return <Cartesian {...props} />;
}
export function AreaChart(props: CartesianProps) {
  return <Cartesian {...props} />;
}
/** Bars, lines, areas and candles in one plot: price with volume, actual against target. */
export function ComposedChart(props: CartesianProps) {
  return <Cartesian {...props} />;
}
export function ScatterChart(props: CartesianProps) {
  return <Cartesian {...props} />;
}

const radius = (r: number | string | undefined, full: number, fallback: number) =>
  r == null ? fallback : typeof r === "number" ? r : (Number.parseFloat(r) / 100) * full;

function arc(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const p = (r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)] as const;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x1, y1] = p(r1, a0);
  const [x2, y2] = p(r1, a1);
  const [x3, y3] = p(r0, a1);
  const [x4, y4] = p(r0, a0);
  return `M${x1},${y1} A${r1},${r1} 0 ${large} 1 ${x2},${y2} L${x3},${y3} ${r0 > 0 ? `A${r0},${r0} 0 ${large} 0 ${x4},${y4}` : ""} Z`;
}

/** Shares of a whole; `innerRadius` makes it a donut. Colour each slice with a `<Cell fill="var(--color-…)" />`. */
export function PieChart({ children }: { children?: React.ReactNode; accessibilityLayer?: boolean }) {
  const { config, resolve } = useChart();
  const size = React.useContext(SizeContext);
  const [active, setActive] = React.useState<number | null>(null);
  if (!size) return null;
  const of = partsOf(children);
  const pie = of<React.ComponentProps<typeof Pie>>(Pie)[0];
  const tooltip = of<{ content?: React.ReactElement }>(ChartTooltip)[0]?.content;
  const legend = of<{ content?: React.ReactElement }>(ChartLegend)[0]?.content;
  if (!pie) return null;
  const cells = (React.Children.toArray(pie.children).filter(React.isValidElement) as React.ReactElement<{ fill?: string }>[]).map((c) => c.props.fill);
  const legendHeight = legend ? 28 : 0;
  const w = size.width;
  const h = size.height - legendHeight;
  const full = Math.min(w, h) / 2 - 4;
  const r1 = radius(pie.outerRadius, full, full);
  const r0 = radius(pie.innerRadius, full, 0);
  const total = pie.data.reduce((sum, d) => sum + num(d[pie.dataKey]), 0) || 1;
  const pad = ((pie.paddingAngle ?? 0) * Math.PI) / 180;
  const nameOf = (d: Datum, i: number) => String(pie.nameKey ? d[pie.nameKey] : i + 1);
  const labelOf = (d: Datum, i: number) => String(config[nameOf(d, i)]?.label ?? nameOf(d, i));
  const colorOf = (d: Datum, i: number) => resolve(cells[i] ?? (d.fill as string | undefined) ?? `var(--color-${nameOf(d, i)})`);
  let angle = 0;
  const slices = pie.data.map((d, i) => {
    const sweep = (num(d[pie.dataKey]) / total) * Math.PI * 2;
    const a0 = angle + pad / 2;
    angle += sweep;
    return { d, i, a0, a1: Math.max(a0, angle - pad / 2) };
  });
  return (
    <View role="group" aria-label={slices.map(({ d, i }) => `${labelOf(d, i)} ${d[pie.dataKey]}`).join(", ")} className="flex-1">
      <View style={{ width: w, height: h }} className="items-center">
        <Svg width={w} height={h} aria-hidden>
          {slices.map(({ d, i, a0, a1 }) => (
            <Path
              key={i}
              d={arc(w / 2, h / 2, r0, active === i ? r1 + 4 : r1, a0, a1)}
              fill={colorOf(d, i)}
              stroke={resolve("surface-1")}
              strokeWidth={1}
              // react-native-svg on web cannot take press handlers; there the slice buttons below take the press.
              onPress={Platform.OS === "web" ? undefined : () => setActive((cur) => (cur === i ? null : i))}
            />
          ))}
        </Svg>
        {/* Keyboard and screen-reader targets, one per slice; on iOS and Android pointers press the slices themselves. */}
        <View className="absolute flex-row" style={{ left: 0, top: 0, width: w, height: h }} pointerEvents={Platform.OS === "web" ? "box-none" : "none"}>
          {slices.map(({ d, i }) => (
            <Pressable
              key={i}
              role="button"
              aria-label={`${labelOf(d, i)}: ${d[pie.dataKey]}`}
              aria-pressed={active === i}
              onPress={() => setActive((cur) => (cur === i ? null : i))}
              className={cn("rounded-sm", focusRing)}
              style={{ width: w / slices.length, height: h }}
            />
          ))}
        </View>
      </View>
      {tooltip && active !== null ? (
        <View pointerEvents="none" className="absolute top-0 left-0">
          {React.cloneElement(tooltip as React.ReactElement<any>, {
            active: true,
            hideLabel: true,
            payload: [{ dataKey: nameOf(slices[active]!.d, active), name: labelOf(slices[active]!.d, active), value: slices[active]!.d[pie.dataKey], color: colorOf(slices[active]!.d, active) }],
          })}
        </View>
      ) : null}
      {legend ? React.cloneElement(legend as React.ReactElement<any>, { payload: slices.map(({ d, i }) => ({ dataKey: nameOf(d, i), value: nameOf(d, i), color: colorOf(d, i) })) }) : null}
    </View>
  );
}

/** Several measures around a circle, one shape per series: compare profiles. */
export function RadarChart({ data, children }: { data: Datum[]; children?: React.ReactNode; accessibilityLayer?: boolean }) {
  const { config, resolve } = useChart();
  const size = React.useContext(SizeContext);
  if (!size) return null;
  const of = partsOf(children);
  const angleKey = of<React.ComponentProps<typeof PolarAngleAxis>>(PolarAngleAxis)[0]?.dataKey;
  const grid = of(PolarGrid).length > 0;
  const radars = of<React.ComponentProps<typeof Radar>>(Radar);
  const legend = of<{ content?: React.ReactElement }>(ChartLegend)[0]?.content;
  const legendHeight = legend ? 28 : 0;
  const w = size.width;
  const h = size.height - legendHeight;
  const R = Math.min(w, h) / 2 - 24;
  const max = niceMax(Math.max(...radars.flatMap((r) => data.map((d) => num(d[r.dataKey])))));
  const pt = (i: number, v: number) => {
    const a = (i / data.length) * Math.PI * 2;
    return [w / 2 + (v / max) * R * Math.sin(a), h / 2 - (v / max) * R * Math.cos(a)] as const;
  };
  const textColor = resolve("on-surface-subtle");
  const label = (d: Datum) => String(angleKey ? d[angleKey] : "");
  return (
    <View
      role="img"
      aria-label={data.map((d) => `${label(d)}: ${radars.map((r) => `${config[r.dataKey]?.label ?? r.dataKey} ${d[r.dataKey]}`).join(", ")}`).join("; ")}
      className="flex-1"
    >
      <Svg width={w} height={h} aria-hidden>
        {grid
          ? [0.25, 0.5, 0.75, 1].map((t) => (
              <Polygon key={t} points={data.map((_, i) => pt(i, max * t).join(",")).join(" ")} fill="none" stroke={resolve("line")} strokeWidth={1} />
            ))
          : null}
        {grid ? data.map((_, i) => <SvgLine key={i} x1={w / 2} y1={h / 2} x2={pt(i, max)[0]} y2={pt(i, max)[1]} stroke={resolve("line")} strokeWidth={1} />) : null}
        {radars.map((r) => (
          <Polygon
            key={r.dataKey}
            points={data.map((d, i) => pt(i, num(d[r.dataKey])).join(",")).join(" ")}
            fill={resolve(r.fill)}
            fillOpacity={r.fillOpacity ?? 0.3}
            stroke={resolve(r.stroke ?? r.fill)}
            strokeWidth={2}
          />
        ))}
        {data.map((d, i) => {
          const [x, y] = pt(i, max * 1.15);
          return (
            <SvgText key={i} x={x} y={y + 4} fontSize={11} fill={textColor} textAnchor="middle">
              {label(d)}
            </SvgText>
          );
        })}
      </Svg>
      {legend ? React.cloneElement(legend as React.ReactElement<any>, { payload: radars.map((r) => ({ dataKey: r.dataKey, value: r.dataKey, color: resolve(r.fill) })) }) : null}
    </View>
  );
}

/** Stages that narrow down (visits → cart → payment). Each stage is a centred band as wide as its value. */
export function FunnelChart({ children }: { children?: React.ReactNode; accessibilityLayer?: boolean }) {
  const { config, resolve } = useChart();
  const size = React.useContext(SizeContext);
  if (!size) return null;
  const of = partsOf(children);
  const funnel = of<React.ComponentProps<typeof Funnel>>(Funnel)[0];
  if (!funnel) return null;
  const cells = (React.Children.toArray(funnel.children).filter(React.isValidElement) as React.ReactElement<{ fill?: string }>[])
    .filter((c) => c.type === Cell)
    .map((c) => c.props.fill);
  const labels = (React.Children.toArray(funnel.children).filter(React.isValidElement) as React.ReactElement<any>[]).some((c) => c.type === LabelList);
  const { width: w, height: h } = size;
  const max = Math.max(...funnel.data.map((d) => num(d[funnel.dataKey]))) || 1;
  const step = h / funnel.data.length;
  // With labels the shape takes the left 60% and the labels sit beside it on the page colour (readable in every theme).
  const shapeW = labels ? w * 0.6 : w;
  const nameOf = (d: Datum, i: number) => String(funnel.nameKey ? d[funnel.nameKey] : i + 1);
  const width = (i: number) => (num(funnel.data[i]?.[funnel.dataKey]) / max) * shapeW;
  return (
    <View role="img" aria-label={funnel.data.map((d, i) => `${config[nameOf(d, i)]?.label ?? nameOf(d, i)}: ${d[funnel.dataKey]}`).join(", ")} className="flex-1">
      <Svg width={w} height={h} aria-hidden>
        {funnel.data.map((d, i) => {
          const top = width(i);
          const bottom = i + 1 < funnel.data.length ? width(i + 1) : top * 0.8;
          const y = i * step;
          const pts = [
            [(shapeW - top) / 2, y],
            [(shapeW + top) / 2, y],
            [(shapeW + bottom) / 2, y + step - 2],
            [(shapeW - bottom) / 2, y + step - 2],
          ]
            .map((p) => p.join(","))
            .join(" ");
          return (
            <G key={i}>
              <Polygon points={pts} fill={resolve(cells[i] ?? `var(--color-${nameOf(d, i)})`)} />
              {labels ? (
                <SvgText x={shapeW + 12} y={y + step / 2 + 4} fontSize={12} fill={resolve("on-surface")}>
                  {`${config[nameOf(d, i)]?.label ?? nameOf(d, i)} · ${num(d[funnel.dataKey]).toLocaleString()}`}
                </SvgText>
              ) : null}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

function sparkPath(values: number[], width: number, height: number) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  return values.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)},${(2 + (height - 4) * (1 - (v - min) / span)).toFixed(1)}`).join(" ");
}

/** A small trend line without axes, for tables and stat cards. Needs no ChartContainer. */
export function Sparkline({
  data,
  color = "chart-1",
  area = false,
  width = 96,
  height = 28,
  className,
  "aria-label": label,
}: {
  data: number[];
  color?: ChartColor;
  area?: boolean;
  width?: number;
  height?: number;
  className?: string;
  "aria-label"?: string;
}) {
  const { theme, resolvedMode } = useTheme();
  if (data.length < 2) return null;
  const triplet = (themes[theme][resolvedMode] as Record<string, string>)[`--kit-${color}`] ?? "0 0 0";
  // kit-allow: SVG props need a concrete colour; the value is the active theme's token
  const stroke = `rgb(${triplet.trim().split(/\s+/).join(",")})`;
  const d = sparkPath(data, width, height);
  return (
    <View className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={{ width, height }}>
      <Svg width={width} height={height}>
        {area ? <Path d={`${d} L${width},${height} L0,${height} Z`} fill={stroke} fillOpacity={0.12} /> : null}
        <Path d={d} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

/** A change in percent, unsigned (the arrow and words carry the direction), in the locale's percent style. */
const percentChange = (delta: number, locale?: string) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(Math.abs(delta) / 100);

/** A KPI: label, value, change against the previous period and an optional sparkline (see web). */
export function ChartStat({
  label,
  value,
  delta,
  deltaLabel,
  trend,
  increaseLabel = "Increase",
  decreaseLabel = "Decrease",
  locale,
  className,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  delta?: number;
  deltaLabel?: React.ReactNode;
  trend?: number[];
  increaseLabel?: string;
  decreaseLabel?: string;
  /** BCP 47 tag for the change: "tr-TR" writes %13,2, "en-US" 13.2%. */
  locale?: string;
  className?: string;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <View className={cn("gap-1 rounded-lg border border-line bg-surface-1 p-4", className)}>
      <Text className="text-caption text-on-surface-subtle">{label}</Text>
      <View className="flex-row items-end justify-between gap-3">
        {/* One line, as on web: a narrow card shrinks the number instead of breaking "₺184.320" in two. */}
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} className="shrink text-heading-lg text-on-surface" style={{ fontVariant: ["tabular-nums"] }}>
          {value}
        </Text>
        {trend ? <Sparkline data={trend} color={up ? "chart-up" : "chart-down"} area width={64} /> : null}
      </View>
      {delta != null ? (
        <View className="flex-row flex-wrap items-center gap-1">
          <Text
            aria-label={`${up ? increaseLabel : decreaseLabel} ${percentChange(delta, locale)}`}
            className={cn("text-caption", up ? "text-on-surface-positive" : "text-on-surface-negative")}
          >
            {up ? "▲" : "▼"} {percentChange(delta, locale)}
          </Text>
          {deltaLabel ? <Text className="text-caption text-on-surface-subtle">{deltaLabel}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

/**
 * Adds a trailing moving average of `key` over `window` rows to each row, as `as` (default `${key}Ort`).
 * The first `window - 1` rows have no average (undefined), as in trading charts.
 */
export function movingAverage<T extends Record<string, unknown>>(data: T[], key: keyof T & string, window: number, as = `${key}Ort`): (T & Record<string, number | undefined>)[] {
  return data.map((row, i) => {
    if (i + 1 < window) return { ...row, [as]: undefined };
    let sum = 0;
    for (let j = i + 1 - window; j <= i; j++) sum += Number(data[j]![key]) || 0;
    return { ...row, [as]: Math.round((sum / window) * 100) / 100 };
  });
}

export type FunnelStep = { label: string; value: number };

/** Conversion of each step against the first one and the loss from the step before; the largest absolute loss is marked. */
export function funnelStats(steps: FunnelStep[]) {
  const first = steps[0]?.value || 1;
  const drops = steps.map((s, i) => (i ? steps[i - 1]!.value - s.value : 0));
  const largest = drops.reduce((best, d, i) => (d > (drops[best] ?? 0) ? i : best), 0);
  return steps.map((s, i) => ({
    ...s,
    share: s.value / first,
    fromPrevious: i ? s.value / (steps[i - 1]!.value || 1) : 1,
    drop: drops[i]!,
    largest: i > 0 && i === largest,
  }));
}

const pct = (v: number) => `%${(v * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;

/** A funnel as rows: count, conversion from the first step, loss from the step before; the largest loss is marked (see web). */
export function FunnelSteps({
  steps,
  conversionLabel = "conversion",
  dropLabel = "lost",
  largestDropLabel = "Largest drop-off",
  className,
}: {
  steps: FunnelStep[];
  conversionLabel?: string;
  dropLabel?: string;
  largestDropLabel?: string;
  className?: string;
}) {
  const rows = funnelStats(steps);
  return (
    <View role="list" className={cn("gap-3", className)}>
      {rows.map((r, i) => (
        <View key={r.label} role="listitem" className="gap-1">
          {i > 0 ? (
            <Text className={cn("text-caption", r.largest ? "text-on-surface-negative" : "text-on-surface-subtle")}>
              ↓ {r.drop.toLocaleString("tr-TR")} {dropLabel} ({pct(1 - r.fromPrevious)}){r.largest ? ` · ${largestDropLabel}` : ""}
            </Text>
          ) : null}
          <View className="flex-row items-baseline justify-between gap-3">
            <Text className="text-body text-on-surface">{r.label}</Text>
            <Text className="text-body text-on-surface">
              {r.value.toLocaleString("tr-TR")} <Text className="text-on-surface-subtle">· {pct(r.share)} {conversionLabel}</Text>
            </Text>
          </View>
          <View
            role="meter"
            aria-label={r.label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(r.share * 100)}
            className="h-2 overflow-hidden rounded-full bg-neutral-subtle"
          >
            <View className="h-full rounded-full bg-chart-1" style={{ width: `${r.share * 100}%` }} />
          </View>
        </View>
      ))}
    </View>
  );
}

export type RetentionCohort = { label: string; size: number; values: (number | null)[] };

/** A cohort retention table; each cell mixes chart-1 into surface-1 in proportion to its share, at most 45% (see web). */
export function RetentionGrid({
  cohorts,
  periods,
  cohortLabel = "Cohort",
  sizeLabel = "Users",
  className,
}: {
  cohorts: RetentionCohort[];
  periods: string[];
  cohortLabel?: string;
  sizeLabel?: string;
  className?: string;
}) {
  const { theme, resolvedMode } = useTheme();
  const vars = themes[theme][resolvedMode] as Record<string, string>;
  // kit-allow: fallback triplet when a theme lacks the role
  const channels = (role: string) => (vars[`--kit-${role}`] ?? "0 0 0").trim().split(/\s+/).map(Number);
  const [a, b] = [channels("chart-1"), channels("surface-1")];
  // kit-allow: heat cell, the chart-1 role mixed into surface-1 in proportion to the value
  const mix = (v: number) => `rgb(${a.map((x, k) => Math.round(x * (v * 0.0045) + b[k]! * (1 - v * 0.0045))).join(",")})`;
  const cell = "w-14 rounded-sm px-1 py-1";
  return (
    <ScrollView horizontal className={className}>
      <View role="table" className="gap-0.5">
        <View role="row" className="flex-row gap-0.5">
          <Text role="columnheader" className={cn(cell, "w-20 text-caption text-on-surface-subtle")}>{cohortLabel}</Text>
          {/* w-16: "Kullanıcı" fits on one line; the grid scrolls sideways when the phone is narrower. */}
          <Text role="columnheader" numberOfLines={1} className={cn(cell, "w-16 text-right text-caption text-on-surface-subtle")}>{sizeLabel}</Text>
          {periods.map((p) => (
            <Text key={p} role="columnheader" className={cn(cell, "text-center text-caption text-on-surface-subtle")}>{p}</Text>
          ))}
        </View>
        {cohorts.map((c) => (
          <View key={c.label} role="row" className="flex-row gap-0.5">
            <Text role="rowheader" className={cn(cell, "w-20 text-caption")}>{c.label}</Text>
            <Text role="cell" className={cn(cell, "w-16 text-right text-caption text-on-surface-subtle")}>{c.size.toLocaleString("tr-TR")}</Text>
            {periods.map((p, i) => {
              const v = c.values[i];
              return (
                <Text
                  key={p}
                  role="cell"
                  aria-label={v == null ? undefined : `${c.label}, ${p}: %${v}`}
                  className={cn(cell, "text-center text-caption")}
                  style={v == null ? undefined : { backgroundColor: mix(v) }}
                >
                  {v == null ? "" : `%${v}`}
                </Text>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
