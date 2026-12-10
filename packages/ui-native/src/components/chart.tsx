import { themes } from "@kit/tokens/native/themes";
import * as React from "react";
import { type LayoutChangeEvent, Pressable, View } from "react-native";
import Svg, { Line as SvgLine, Path, Rect, Text as SvgText, Circle } from "react-native-svg";
import { cn } from "../lib/utils";
import { Text } from "./text";
import { useTheme } from "./theme-provider";

/** Chart colours are token roles (chart-1 … chart-5), never raw colours. */
export type ChartColor = "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5";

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
          className={cn("aspect-video w-full", className)}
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
        const key = String(item.dataKey ?? item.name ?? "value");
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
        const key = String(item.dataKey ?? item.value ?? "value");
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

// Parts that only describe the chart; BarChart / LineChart read their props.
export function CartesianGrid(_props: { vertical?: boolean; horizontal?: boolean }) {
  return null;
}
export function XAxis(_props: { dataKey: string; tickLine?: boolean; axisLine?: boolean; tickFormatter?: (value: any, index: number) => string }) {
  return null;
}
export function Bar(_props: { dataKey: string; fill?: string; radius?: number }) {
  return null;
}
export function Line(_props: { dataKey: string; stroke?: string; strokeWidth?: number; type?: "monotone" | "linear"; dot?: boolean }) {
  return null;
}

type Datum = Record<string, string | number>;

interface CartesianProps {
  data: Datum[];
  /** Accepted for the same API as web; the chart is always exposed as one labelled image with a text summary. */
  accessibilityLayer?: boolean;
  children?: React.ReactNode;
}

const PAD = { top: 8, right: 8, bottom: 26, left: 8 };

function niceMax(v: number) {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

function Cartesian({ data, children, kind }: CartesianProps & { kind: "bar" | "line" }) {
  const { config, resolve } = useChart();
  const size = React.useContext(SizeContext);
  const [active, setActive] = React.useState<number | null>(null);
  if (!size) return null;

  const parts = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<any>[];
  const of = (t: unknown) => parts.filter((p) => p.type === t);
  const xAxis = of(XAxis)[0]?.props as React.ComponentProps<typeof XAxis> | undefined;
  const grid = of(CartesianGrid)[0]?.props as React.ComponentProps<typeof CartesianGrid> | undefined;
  const tooltip = of(ChartTooltip)[0]?.props.content as React.ReactElement | undefined;
  const legend = of(ChartLegend)[0]?.props.content as React.ReactElement | undefined;
  const series = (kind === "bar" ? of(Bar) : of(Line)).map((p) => ({ ...(p.props as { dataKey: string; fill?: string; stroke?: string; radius?: number; strokeWidth?: number; type?: string; dot?: boolean }) }));

  const legendHeight = legend ? 28 : 0;
  const w = size.width;
  const h = size.height - legendHeight;
  const plotW = w - PAD.left - PAD.right;
  const plotH = h - PAD.top - PAD.bottom;
  const max = niceMax(Math.max(0, ...series.flatMap((s) => data.map((d) => Number(d[s.dataKey]) || 0))));
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const band = plotW / Math.max(1, data.length);
  const cx = (i: number) => PAD.left + band * i + band / 2;
  const colorOf = (s: (typeof series)[number]) => resolve(kind === "bar" ? s.fill : s.stroke);
  const lineColor = resolve("line");
  const textColor = resolve("on-surface-subtle");

  const labelOf = (d: Datum, i: number) => {
    const raw = xAxis ? d[xAxis.dataKey] : i;
    return xAxis?.tickFormatter ? xAxis.tickFormatter(raw, i) : String(raw);
  };
  const payload = (i: number): Payload[] =>
    series.map((s) => ({ dataKey: s.dataKey, name: String(config[s.dataKey]?.label ?? s.dataKey), value: data[i][s.dataKey], color: colorOf(s) }));

  const barW = Math.min(40, (band * 0.7) / Math.max(1, series.length));
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <View role="group" aria-label={config ? Object.values(config).map((c) => String(c.label ?? "")).join(", ") : undefined} className="flex-1">
      <View style={{ width: w, height: h }}>
        <Svg width={w} height={h} aria-hidden>
          {grid?.horizontal === false
            ? null
            : ticks.map((t) => <SvgLine key={t} x1={PAD.left} x2={w - PAD.right} y1={y(max * t)} y2={y(max * t)} stroke={lineColor} strokeWidth={1} />)}
          {grid?.vertical === true ? data.map((_, i) => <SvgLine key={i} x1={cx(i)} x2={cx(i)} y1={PAD.top} y2={PAD.top + plotH} stroke={lineColor} strokeWidth={1} />) : null}
          {active !== null && kind === "bar" ? <Rect x={PAD.left + band * active} y={PAD.top} width={band} height={plotH} fill={resolve("neutral-subtle")} /> : null}
          {kind === "bar"
            ? series.map((s, si) =>
                data.map((d, i) => {
                  const v = Number(d[s.dataKey]) || 0;
                  const x = cx(i) - (barW * series.length) / 2 + barW * si;
                  const r = Math.min(s.radius ?? 0, barW / 2, y(0) - y(v));
                  return <Rect key={`${s.dataKey}-${i}`} x={x + 1} y={y(v)} width={Math.max(1, barW - 2)} height={y(0) - y(v)} rx={r} fill={colorOf(s)} />;
                }),
              )
            : series.map((s) => {
                const pts = data.map((d, i) => [cx(i), y(Number(d[s.dataKey]) || 0)] as const);
                const dPath = pts
                  .map(([px, py], i) => {
                    if (i === 0) return `M${px},${py}`;
                    const [qx, qy] = pts[i - 1];
                    return s.type === "linear" ? `L${px},${py}` : `C${(qx + px) / 2},${qy} ${(qx + px) / 2},${py} ${px},${py}`;
                  })
                  .join(" ");
                return (
                  <React.Fragment key={s.dataKey}>
                    <Path d={dPath} stroke={colorOf(s)} strokeWidth={s.strokeWidth ?? 2} fill="none" strokeLinecap="round" />
                    {s.dot === false && active === null ? null : pts.map(([px, py], i) => (s.dot === false && active !== i ? null : <Circle key={i} cx={px} cy={py} r={active === i ? 4 : 3} fill={colorOf(s)} />))}
                  </React.Fragment>
                );
              })}
          {xAxis?.axisLine === false ? null : <SvgLine x1={PAD.left} x2={w - PAD.right} y1={y(0)} y2={y(0)} stroke={lineColor} strokeWidth={1} />}
          {data.map((d, i) => (
            <SvgText key={i} x={cx(i)} y={h - 8} fontSize={11} fill={textColor} textAnchor="middle">
              {labelOf(d, i)}
            </SvgText>
          ))}
        </Svg>
        {/* One press target per category: works the same with touch, mouse and keyboard, and each reads its values aloud. */}
        <View className="absolute flex-row" style={{ left: PAD.left, top: PAD.top, width: plotW, height: plotH }}>
          {data.map((d, i) => (
            <Pressable
              key={i}
              role="button"
              aria-label={`${labelOf(d, i)}: ${series.map((s) => `${config[s.dataKey]?.label ?? s.dataKey} ${d[s.dataKey]}`).join(", ")}`}
              aria-pressed={active === i}
              onPress={() => setActive((cur) => (cur === i ? null : i))}
              style={{ flex: 1, height: plotH }}
            />
          ))}
        </View>
      </View>
      {tooltip && active !== null ? (
        <View pointerEvents="none" className="absolute top-0" style={{ left: Math.max(0, Math.min(w - 140, cx(active) - 70)) }}>
          {React.cloneElement(tooltip as React.ReactElement<any>, { active: true, payload: payload(active), label: labelOf(data[active], active) })}
        </View>
      ) : null}
      {legend ? React.cloneElement(legend as React.ReactElement<any>, { payload: series.map((s) => ({ dataKey: s.dataKey, value: s.dataKey, color: colorOf(s) })) }) : null}
    </View>
  );
}

export function BarChart(props: CartesianProps) {
  return <Cartesian kind="bar" {...props} />;
}

export function LineChart(props: CartesianProps) {
  return <Cartesian kind="line" {...props} />;
}
