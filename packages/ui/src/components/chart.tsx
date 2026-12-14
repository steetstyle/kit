"use client";

import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "../lib/utils";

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

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null);

function useChart() {
  const ctx = React.useContext(ChartContext);
  if (!ctx) throw new Error("Chart parts must be used inside <ChartContainer>.");
  return ctx;
}

/**
 * Wraps a Recharts chart: gives it a size, the token colours and a themed look. Each series key in `config`
 * becomes `var(--color-<key>)`; use it as the fill or stroke: fill="var(--color-sales)".
 * Give the container a height (aspect-video or h-64); give the chart an accessibilityLayer for keyboard use.
 */
export function ChartContainer({
  className,
  children,
  config,
  ...props
}: React.ComponentProps<"div"> & { config: ChartConfig; children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"] }) {
  const style = Object.fromEntries(
    Object.entries(config)
      .filter(([, v]) => v.color)
      .map(([key, v]) => [`--color-${key}`, `var(--kit-${v.color})`]),
  ) as React.CSSProperties;
  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        style={style}
        className={cn(
          "flex aspect-video justify-center text-caption",
          // kit-allow: SVG strokes have no line-* utility family; stroke-line is the same role as border-line
          "[&_.recharts-cartesian-axis-tick_text]:fill-on-surface-subtle [&_.recharts-cartesian-grid_line]:stroke-line [&_.recharts-curve.recharts-tooltip-cursor]:stroke-line",
          "[&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-surface]:outline-hidden",
          // kit-allow: SVG strokes have no line-* utility family; polar grid lines use the border-line role
          "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-neutral-subtle [&_.recharts-polar-grid_line]:stroke-line [&_.recharts-polar-grid_path]:stroke-line",
          // kit-allow: reference lines use the line-input role (3:1) as a stroke
          "[&_.recharts-polar-angle-axis-tick_text]:fill-on-surface-subtle [&_.recharts-label]:fill-on-surface-subtle [&_.recharts-reference-line_line]:stroke-line-input",
          "[&_.recharts-sector]:stroke-surface-1 [&_.recharts-funnel-trapezoid]:stroke-surface-1 [&_.recharts-label-list_text]:fill-on-surface",
          className,
        )}
        {...props}
      >
        <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

export const ChartTooltip = RechartsPrimitive.Tooltip;
export const ChartLegend = RechartsPrimitive.Legend;

type Payload = {
  dataKey?: string | number;
  name?: string | number;
  value?: number | string;
  color?: string;
};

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
    <div
      data-slot="chart-tooltip"
      className={cn("grid min-w-32 items-start gap-1.5 rounded-md bg-surface-popover px-2.5 py-1.5 text-caption text-on-surface shadow-overlay", className)}
    >
      {!hideLabel && label != null && <div className="text-label">{label}</div>}
      <div className="grid gap-1.5">
        {payload.map((item) => {
          // A pie slice or funnel stage is named by its nameKey value ("web"), not by the shared dataKey ("pay").
        const key = [item.name, item.dataKey].map((k) => (k == null ? undefined : String(k))).find((k) => k && k in config) ?? String(item.dataKey ?? item.name ?? "value");
          const entry = config[key];
          const name = String(entry?.label ?? item.name ?? key);
          return (
            <div key={key} className="flex items-center gap-2">
              {!hideIndicator && <span className="size-2.5 shrink-0 rounded-xs" style={{ backgroundColor: item.color }} />}
              <span className="text-on-surface-subtle">{name}</span>
              {item.value != null && (
                <span className="ml-auto font-medium text-on-surface tabular-nums">
                  {formatter ? formatter(item.value, name) : typeof item.value === "number" ? item.value.toLocaleString() : item.value}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ChartLegendContent({ payload, className, hideIcon = false }: { payload?: Payload[]; className?: string; hideIcon?: boolean }) {
  const { config } = useChart();
  if (!payload?.length) return null;
  return (
    <div data-slot="chart-legend" className={cn("flex items-center justify-center gap-4 pt-3", className)}>
      {payload.map((item) => {
        const key = [item.value, item.dataKey].map((k) => (k == null ? undefined : String(k))).find((k) => k && k in config) ?? String(item.dataKey ?? item.value ?? "value");
        const entry = config[key];
        const Icon = entry?.icon;
        return (
          <div key={key} className="flex items-center gap-1.5 text-caption text-on-surface-subtle">
            {Icon && !hideIcon ? <Icon /> : <span className="size-2.5 shrink-0 rounded-xs" style={{ backgroundColor: item.color }} />}
            {entry?.label ?? key}
          </div>
        );
      })}
    </div>
  );
}

// The chart types, series and axes, under the same names on web (Recharts) and native (react-native-svg).
export {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Funnel,
  FunnelChart,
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
  XAxis,
  YAxis,
} from "recharts";

/** Which data fields hold a candle's prices. */
export interface CandlestickProps {
  open?: string;
  high?: string;
  low?: string;
  close?: string;
  /** Candle colour roles; rising candles are filled, falling ones too, each with its own role. */
  upColor?: ChartColor;
  downColor?: ChartColor;
}

interface CandleShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: Record<string, number>;
}

/**
 * OHLC candles for trading charts. Put it in a ComposedChart (with a YAxis domain such as ["auto", "auto"]):
 * the wick runs from low to high, the body from open to close, chart-up when it closed higher, chart-down when lower.
 */
export function Candlestick({ open = "open", high = "high", low = "low", close = "close", upColor = "chart-up", downColor = "chart-down" }: CandlestickProps) {
  const Shape = ({ x = 0, y = 0, width = 0, height = 0, payload }: CandleShapeProps) => {
    if (!payload) return null;
    const hi = payload[high]!;
    const lo = payload[low]!;
    const per = hi === lo ? 0 : height / (hi - lo);
    const at = (v: number) => y + (hi - v) * per;
    const up = payload[close]! >= payload[open]!;
    const color = `var(--kit-${up ? upColor : downColor})`;
    const top = at(Math.max(payload[open]!, payload[close]!));
    const bottom = at(Math.min(payload[open]!, payload[close]!));
    const cx = x + width / 2;
    const bodyW = Math.max(3, width * 0.6);
    return (
      <g data-slot="candle" data-direction={up ? "up" : "down"}>
        <line x1={cx} x2={cx} y1={y} y2={y + height} stroke={color} strokeWidth={1} />
        <rect x={cx - bodyW / 2} y={top} width={bodyW} height={Math.max(1, bottom - top)} fill={color} rx={1} />
      </g>
    );
  };
  return <RechartsPrimitive.Bar dataKey={(d: Record<string, number>) => [d[low], d[high]]} shape={<Shape />} isAnimationActive={false} />;
}

function sparkPath(values: number[], width: number, height: number) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  return values.map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(1)},${(2 + (height - 4) * (1 - (v - min) / span)).toFixed(1)}`).join(" ");
}

/** A small trend line without axes, for tables and stat cards. It is decorative unless you give it a label. */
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
  /** Fills the space under the line with a light wash of the same colour. */
  area?: boolean;
  width?: number;
  height?: number;
  className?: string;
  "aria-label"?: string;
}) {
  if (data.length < 2) return null;
  const d = sparkPath(data, width, height);
  const stroke = `var(--kit-${color})`;
  return (
    <svg
      data-slot="sparkline"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn("shrink-0 overflow-visible", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {area ? <path d={`${d} L${width},${height} L0,${height} Z`} fill={stroke} fillOpacity={0.12} /> : null}
      <path d={d} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A change in percent, unsigned (the arrow and words carry the direction), in the locale's percent style. */
const percentChange = (delta: number, locale?: string) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(Math.abs(delta) / 100);

/**
 * A KPI: label, value, change against the previous period and an optional sparkline. The change is told in words and
 * colour together ("▲ 12,4%"), so it never depends on colour alone.
 */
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
  /** Change in percent; positive is up. */
  delta?: number;
  /** What the change compares with: "geçen aya göre". */
  deltaLabel?: React.ReactNode;
  trend?: number[];
  /** Screen-reader words for the direction (the arrow is hidden from them). */
  increaseLabel?: string;
  decreaseLabel?: string;
  /** BCP 47 tag for the change: "tr-TR" writes %13,2, "en-US" 13.2%. */
  locale?: string;
  className?: string;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div data-slot="chart-stat" className={cn("flex flex-col gap-1 rounded-lg border border-line bg-surface-1 p-4", className)}>
      <span className="text-caption text-on-surface-subtle">{label}</span>
      <div className="flex items-end justify-between gap-3">
        <span className="text-heading-lg text-on-surface tabular-nums">{value}</span>
        {trend ? <Sparkline data={trend} color={up ? "chart-up" : "chart-down"} area width={64} /> : null}
      </div>
      {delta != null ? (
        <span className="flex flex-wrap items-center gap-1 text-caption">
          <span className={cn("tabular-nums", up ? "text-on-surface-positive" : "text-on-surface-negative")}>
            <span aria-hidden>{up ? "▲" : "▼"}</span>
            <span className="sr-only">{up ? increaseLabel : decreaseLabel}</span> {percentChange(delta, locale)}
          </span>
          {deltaLabel ? <span className="text-on-surface-subtle">{deltaLabel}</span> : null}
        </span>
      ) : null}
    </div>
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

/**
 * A funnel as rows (Amplitude / Mixpanel style): each step's count, its conversion from the first step and the loss from
 * the step before. The largest loss is marked in words and colour.
 */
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
    <ol data-slot="funnel-steps" className={cn("flex flex-col gap-3", className)}>
      {rows.map((r, i) => (
        <li key={r.label} className="flex flex-col gap-1">
          {i > 0 ? (
            <span data-largest={r.largest || undefined} className={cn("text-caption tabular-nums", r.largest ? "text-on-surface-negative" : "text-on-surface-subtle")}>
              ↓ {r.drop.toLocaleString("tr-TR")} {dropLabel} ({pct(1 - r.fromPrevious)}){r.largest ? ` · ${largestDropLabel}` : ""}
            </span>
          ) : null}
          <div className="flex items-baseline justify-between gap-3 text-body">
            <span className="text-on-surface">{r.label}</span>
            <span className="text-on-surface tabular-nums">
              {r.value.toLocaleString("tr-TR")} <span className="text-on-surface-subtle">· {pct(r.share)} {conversionLabel}</span>
            </span>
          </div>
          <div
            role="meter"
            aria-label={r.label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(r.share * 100)}
            className="h-2 overflow-hidden rounded-full bg-neutral-subtle"
          >
            <div className="h-full rounded-full bg-chart-1" style={{ width: `${r.share * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export type RetentionCohort = { label: string; size: number; values: (number | null)[] };

/**
 * A cohort retention table: one row per install cohort, one column per period, each cell the share (0–100) still active.
 * Cell fill deepens with the share (chart-1 mixed into the surface, at most 45%, so the text keeps its contrast).
 */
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
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table data-slot="retention-grid" className="w-full border-separate border-spacing-0.5 text-caption tabular-nums">
        <thead>
          <tr>
            <th scope="col" className="px-2 py-1 text-left font-medium text-on-surface-subtle">{cohortLabel}</th>
            <th scope="col" className="px-2 py-1 text-right font-medium text-on-surface-subtle">{sizeLabel}</th>
            {periods.map((p) => (
              <th key={p} scope="col" className="px-2 py-1 text-center font-medium text-on-surface-subtle">{p}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cohorts.map((c) => (
            <tr key={c.label}>
              <th scope="row" className="px-2 py-1 text-left font-medium text-on-surface">{c.label}</th>
              <td className="px-2 py-1 text-right text-on-surface-subtle">{c.size.toLocaleString("tr-TR")}</td>
              {periods.map((p, i) => {
                const v = c.values[i];
                return (
                  <td
                    key={p}
                    className="rounded-sm px-2 py-1 text-center text-on-surface"
                    // kit-allow: heat cell, the chart-1 role mixed into surface-1 in proportion to the value
                    style={v == null ? undefined : { background: `color-mix(in oklab, var(--kit-chart-1) ${Math.round(v * 0.45)}%, var(--kit-surface-1))` }}
                  >
                    {v == null ? "" : `%${v}`}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
