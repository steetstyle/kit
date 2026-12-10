"use client";

import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "../lib/utils";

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
      .map(([key, v]) => [`--color-${key}`, `var(--color-${v.color})`]),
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
          "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-neutral-subtle",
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
      {!hideLabel && label != null && <div className="text-label font-medium">{label}</div>}
      <div className="grid gap-1.5">
        {payload.map((item) => {
          const key = String(item.dataKey ?? item.name ?? "value");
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
        const key = String(item.dataKey ?? item.value ?? "value");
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
