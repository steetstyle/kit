"use client";

// Kit catalog components on web (@kit/ui). The basic catalog lives in ./index.tsx.
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Area,
  AreaChart,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartStat,
  ChartTooltip,
  ChartTooltipContent,
  DataTable,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Field,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Label,
  Line,
  LineChart,
  Pie,
  PieChart,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Spinner,
  Switch,
  XAxis,
  cn,
  type ChartConfig,
} from "@kit/ui";
import * as Lucide from "lucide-react";
import * as React from "react";
import type { Action } from "../core/types.ts";
import { CHART_HEIGHT_CLASS, cellText, initials, pick } from "../react/kit.ts";
import { ICON_NAMES, safeMediaUrl, useInputValue, type Catalog, type NodeProps } from "../react/surface.tsx";

type Ctx = NodeProps["ctx"];
type Node = NodeProps["node"];

export const flexStyle = (node: Node): React.CSSProperties | undefined => (typeof node.weight === "number" ? { flexGrow: node.weight, flexBasis: 0, minWidth: 0 } : undefined);

export const a11yLabel = (ctx: Ctx, node: Node) => {
  const a = node["@accessibility"];
  return a?.label === undefined ? undefined : ctx.string(a.label);
};

/** @accessibility → aria props: label, description (a hidden text linked by aria-describedby) and live. */
export function useA11y(ctx: Ctx, node: Node) {
  const id = React.useId();
  const a = node["@accessibility"];
  const description = a?.description === undefined ? undefined : ctx.string(a.description);
  return {
    props: { "aria-label": a?.label === undefined ? undefined : ctx.string(a.label), "aria-describedby": description ? id : undefined, "aria-live": a?.live },
    extra: description ? (
      <span id={id} className="sr-only">
        {description}
      </span>
    ) : null,
  };
}

type IconComp = React.ComponentType<{ className?: string; "aria-hidden"?: boolean; "aria-label"?: string }>;
export const lucideIcon = (name: string): IconComp | undefined => {
  const key = ICON_NAMES[name as keyof typeof ICON_NAMES];
  return key ? (Lucide as unknown as Record<string, IconComp>)[key] : undefined;
};

const enumOf = <const T extends string>(values: readonly T[], v: unknown, fallback: T): T => ((values as readonly unknown[]).includes(v) ? (v as T) : fallback);
const words = (locale?: string) =>
  locale?.toLowerCase().startsWith("tr") ? { up: "Artış", down: "Azalış", loading: "Yükleniyor" } : { up: "Increase", down: "Decrease", loading: "Loading" };
const percent = (value: number, locale?: string) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(value);

/* ── Primitives ── */

function BadgeNode({ node, ctx }: NodeProps) {
  return (
    <Badge style={flexStyle(node)} tone={enumOf(["neutral", "brand", "positive", "warning", "negative", "info"], node.tone, "neutral")} appearance={enumOf(["soft", "solid"], node.appearance, "soft")}>
      {ctx.string(node.text)}
    </Badge>
  );
}

function AvatarNode({ node, ctx }: NodeProps) {
  const name = ctx.string(node.name);
  const url = node.url === undefined ? undefined : safeMediaUrl(ctx.string(node.url));
  return (
    <Avatar size={enumOf(["sm", "md", "lg"], node.size, "md")} role="img" aria-label={name}>
      {url ? <AvatarImage src={url} alt="" /> : null}
      <AvatarFallback aria-hidden>{initials(name, ctx.processor.options.locale)}</AvatarFallback>
    </Avatar>
  );
}

function SpinnerNode({ node, ctx }: NodeProps) {
  const text = node.label === undefined ? words(ctx.processor.options.locale).loading : ctx.string(node.label);
  return <Spinner aria-label={text} />;
}

function ProgressNode({ node, ctx }: NodeProps) {
  const id = React.useId();
  const locale = ctx.processor.options.locale;
  const max = ctx.number(node.max) ?? 100;
  const value = Math.max(0, Math.min(max, ctx.number(node.value) ?? 0));
  const share = max > 0 ? value / max : 0;
  return (
    <div className="flex flex-col gap-1.5" style={flexStyle(node)}>
      <div className="flex justify-between gap-3 text-label">
        <span id={id}>{ctx.string(node.label)}</span>
        {ctx.boolean(node.showValue) ? (
          <span aria-hidden className="text-on-surface-subtle tabular-nums">
            {percent(share, locale)}
          </span>
        ) : null}
      </div>
      <Progress value={share * 100} aria-labelledby={id} aria-valuetext={percent(share, locale)} />
    </div>
  );
}

function SkeletonNode({ node }: NodeProps) {
  const shape = enumOf(["line", "block", "circle"], node.shape, "line");
  if (shape === "circle") return <Skeleton aria-hidden className="size-control-md rounded-full" />;
  if (shape === "block") return <Skeleton aria-hidden className="h-24 w-full" style={flexStyle(node)} />;
  const lines = Math.max(1, Math.min(8, Number(node.lines ?? 1)));
  return (
    <div aria-hidden className="flex flex-col gap-2" style={flexStyle(node)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-4", i === lines - 1 && lines > 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}

function SwitchNode({ node, ctx }: NodeProps) {
  const [checked, setChecked] = useInputValue(ctx, node.value, ctx.boolean);
  const id = React.useId();
  const description = node.description === undefined ? undefined : ctx.string(node.description);
  return (
    <div className="flex items-start justify-between gap-3" style={flexStyle(node)}>
      <div className="flex min-w-0 flex-col gap-0.5">
        <Label htmlFor={id}>{ctx.string(node.label)}</Label>
        {description ? (
          <p id={`${id}-d`} className="text-caption text-on-surface-subtle">
            {description}
          </p>
        ) : null}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={setChecked} aria-describedby={description ? `${id}-d` : undefined} />
    </div>
  );
}

function SelectNode({ node, ctx }: NodeProps) {
  const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
  const options = ((node.options as { label: unknown; value: string }[]) ?? []).map((o) => ({ value: String(o.value), label: ctx.string(o.label) }));
  const error = ctx.failedChecks(node)[0];
  return (
    <Field label={ctx.string(node.label)} error={value ? error : undefined} style={flexStyle(node)}>
      <Select value={value || undefined} onValueChange={setValue}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={node.placeholder === undefined ? undefined : ctx.string(node.placeholder)} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

/* ── Components ── */

function AlertNode({ node, ctx }: NodeProps) {
  const title = node.title === undefined ? undefined : ctx.string(node.title);
  return (
    <Alert style={flexStyle(node)} tone={enumOf(["neutral", "info", "positive", "warning", "negative"], node.tone, "neutral")} action={typeof node.action === "string" ? ctx.child(node.action) : undefined}>
      {title ? <AlertTitle>{title}</AlertTitle> : null}
      <AlertDescription>{ctx.string(node.text)}</AlertDescription>
    </Alert>
  );
}

function AccordionNode({ node, ctx }: NodeProps) {
  const items = (node.items as { title: unknown; child: string }[]) ?? [];
  const open = Array.isArray(node.open) ? (node.open as number[]).map(String) : [];
  const body = items.map((it, i) => (
    <AccordionItem key={i} value={String(i)}>
      <AccordionTrigger>{ctx.string(it.title)}</AccordionTrigger>
      <AccordionContent>{ctx.child(it.child)}</AccordionContent>
    </AccordionItem>
  ));
  return node.multiple === true ? (
    <Accordion type="multiple" defaultValue={open} style={flexStyle(node)}>
      {body}
    </Accordion>
  ) : (
    <Accordion type="single" collapsible defaultValue={open[0]} style={flexStyle(node)}>
      {body}
    </Accordion>
  );
}

function ItemNode({ node, ctx }: NodeProps) {
  const Icon = typeof node.icon === "string" ? lucideIcon(ctx.string(node.icon)) : undefined;
  const avatar = node.avatar === undefined ? undefined : ctx.string(node.avatar);
  const description = node.description === undefined ? undefined : ctx.string(node.description);
  const variant = enumOf(["default", "outline", "muted"], node.variant, "default");
  const content = (
    <>
      {Icon ? (
        <ItemMedia>
          <Icon aria-hidden />
        </ItemMedia>
      ) : avatar ? (
        <Avatar size="sm" aria-hidden>
          <AvatarFallback>{initials(avatar, ctx.processor.options.locale)}</AvatarFallback>
        </Avatar>
      ) : null}
      <ItemContent>
        <ItemTitle>{ctx.string(node.title)}</ItemTitle>
        {description ? <ItemDescription>{description}</ItemDescription> : null}
      </ItemContent>
      {typeof node.trailing === "string" ? <ItemActions>{ctx.child(node.trailing)}</ItemActions> : null}
    </>
  );
  if (!node.action) {
    return (
      <Item variant={variant} style={flexStyle(node)}>
        {content}
      </Item>
    );
  }
  return (
    <Item asChild variant={variant} style={flexStyle(node)}>
      <button type="button" onClick={() => ctx.run(node.action as Action, node.id)}>
        {content}
      </button>
    </Item>
  );
}

function EmptyNode({ node, ctx }: NodeProps) {
  const Icon = typeof node.icon === "string" ? lucideIcon(ctx.string(node.icon)) : undefined;
  const text = node.text === undefined ? undefined : ctx.string(node.text);
  return (
    <Empty style={flexStyle(node)}>
      <EmptyHeader>
        {Icon ? (
          <EmptyMedia>
            <Icon aria-hidden />
          </EmptyMedia>
        ) : null}
        <EmptyTitle>{ctx.string(node.title)}</EmptyTitle>
        {text ? <EmptyDescription>{text}</EmptyDescription> : null}
      </EmptyHeader>
      {typeof node.action === "string" ? <EmptyContent>{ctx.child(node.action)}</EmptyContent> : null}
    </Empty>
  );
}

type Row = Record<string, unknown>;
const rowsOf = (ctx: Ctx, v: unknown): Row[] => {
  const r = ctx.value(v);
  return Array.isArray(r) ? (r.filter((x) => x && typeof x === "object") as Row[]) : [];
};

function TableNode({ node, ctx }: NodeProps) {
  const locale = ctx.processor.options.locale;
  const rows = rowsOf(ctx, node.rows);
  const columns = React.useMemo(
    () =>
      ((node.columns as { key: string; label: unknown; align?: string }[]) ?? []).map((c) => ({
        accessorKey: c.key,
        header: ctx.string(c.label),
        meta: { align: c.align === "end" ? ("end" as const) : ("start" as const) },
        cell: ({ getValue }: { getValue: () => unknown }) => cellText(getValue(), locale),
      })),
    [node.columns, ctx, locale],
  );
  return (
    <div style={flexStyle(node)} className="min-w-0">
      <DataTable aria-label={ctx.string(node.caption)} locale={locale} columns={columns} data={rows} pageSize={typeof node.pageSize === "number" ? node.pageSize : undefined} />
    </div>
  );
}

function KeyValueNode({ node, ctx }: NodeProps) {
  const items = (node.items as { label: unknown; value: unknown }[]) ?? [];
  return (
    <dl style={flexStyle(node)} className={cn("grid gap-x-6 gap-y-2", node.columns === "2" || node.columns === 2 ? "sm:grid-cols-2" : "grid-cols-1")}>
      {items.map((it, i) => (
        <div key={i} className="flex items-baseline justify-between gap-4 text-body-md">
          <dt className="text-on-surface-subtle">{ctx.string(it.label)}</dt>
          <dd className="text-right font-medium text-on-surface tabular-nums">{ctx.string(it.value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function StatNode({ node, ctx }: NodeProps) {
  const w = words(ctx.processor.options.locale);
  const trend = ctx.value(node.trend);
  return (
    <ChartStat
      className="min-w-0"
      label={ctx.string(node.label)}
      value={ctx.string(node.value)}
      delta={node.delta === undefined ? undefined : ctx.number(node.delta)}
      deltaLabel={node.deltaLabel === undefined ? undefined : ctx.string(node.deltaLabel)}
      trend={Array.isArray(trend) ? trend.map(Number).filter((x) => !Number.isNaN(x)) : undefined}
      increaseLabel={w.up}
      decreaseLabel={w.down}
      locale={ctx.processor.options.locale}
    />
  );
}

const CHART_COLORS = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const;

/** Pie slices get keys c0, c1 … so any category name (Turkish, spaces) works as a colour variable. */
export function chartModel(ctx: Ctx, node: Node) {
  const kind = enumOf(["bar", "line", "area", "pie", "donut"], node.kind, "bar");
  const x = String(node.x ?? "");
  const rows = rowsOf(ctx, node.data);
  const series = ((node.series as { key: string; label: unknown }[]) ?? []).map((s) => ({ key: String(s.key), label: ctx.string(s.label) }));
  const round = kind === "pie" || kind === "donut";
  const data = round ? rows.map((r, i) => ({ ...r, __slice: `c${i}` })) : rows;
  const config: ChartConfig = round
    ? Object.fromEntries(rows.map((r, i) => [`c${i}`, { label: cellText(r[x]), color: CHART_COLORS[i % 5] }]))
    : Object.fromEntries(series.map((s, i) => [s.key, { label: s.label, color: CHART_COLORS[i % 5] }]));
  return { kind, x, rows, data, series: round ? series.slice(0, 1) : series, config, round };
}

function ChartNode({ node, ctx }: NodeProps) {
  const locale = ctx.processor.options.locale;
  const { kind, x, rows, data, series, config, round } = chartModel(ctx, node);
  const title = ctx.string(node.title);
  const description = node.description === undefined ? undefined : ctx.string(node.description);
  const xLabel = node.xLabel === undefined ? x : ctx.string(node.xLabel);
  const stack = node.stacked === true ? "a" : undefined;
  const legend = round || series.length > 1 ? <ChartLegend content={<ChartLegendContent />} /> : null;
  // A flat list, not a fragment: the charts look for their axes among their direct children.
  const axis = [
    <CartesianGrid key="grid" vertical={false} />,
    <XAxis key="x" dataKey={x} tickLine={false} axisLine={false} />,
    <ChartTooltip key="tip" content={<ChartTooltipContent />} />,
    legend ? React.cloneElement(legend, { key: "legend" }) : null,
  ];
  return (
    <figure style={flexStyle(node)} className="flex min-w-0 flex-col gap-2">
      <figcaption className="flex flex-col gap-0.5">
        <span className="text-label font-medium text-on-surface">{title}</span>
        {description ? <span className="text-caption text-on-surface-subtle">{description}</span> : null}
      </figcaption>
      <ChartContainer config={config} role="img" aria-label={title} className={pick(CHART_HEIGHT_CLASS, node.height, "md")}>
        {kind === "bar" ? (
          <BarChart data={data} accessibilityLayer>
            {axis}
            {series.map((s) => (
              <Bar key={s.key} dataKey={s.key} fill={`var(--color-${s.key})`} radius={4} stackId={stack} />
            ))}
          </BarChart>
        ) : kind === "line" ? (
          <LineChart data={data} accessibilityLayer>
            {axis}
            {series.map((s) => (
              <Line key={s.key} dataKey={s.key} type="monotone" stroke={`var(--color-${s.key})`} strokeWidth={2} dot={false} />
            ))}
          </LineChart>
        ) : kind === "area" ? (
          <AreaChart data={data} accessibilityLayer>
            {axis}
            {series.map((s) => (
              <Area key={s.key} dataKey={s.key} type="monotone" stroke={`var(--color-${s.key})`} fill={`var(--color-${s.key})`} fillOpacity={0.2} stackId={stack} />
            ))}
          </AreaChart>
        ) : (
          <PieChart accessibilityLayer>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            {legend}
            {series[0] ? (
              <Pie data={data} dataKey={series[0].key} nameKey="__slice" innerRadius={kind === "donut" ? "55%" : 0} paddingAngle={kind === "donut" ? 2 : 0}>
                {data.map((_, i) => (
                  <Cell key={i} fill={`var(--color-c${i})`} />
                ))}
              </Pie>
            ) : null}
          </PieChart>
        )}
      </ChartContainer>
      {/* The same numbers for screen readers: a chart picture says little on its own. */}
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">{xLabel}</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{cellText(r[x], locale)}</th>
              {series.map((s) => (
                <td key={s.key}>{cellText(r[s.key], locale)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export const webKitNodes: Catalog = {
  Badge: BadgeNode,
  Avatar: AvatarNode,
  Spinner: SpinnerNode,
  Progress: ProgressNode,
  Skeleton: SkeletonNode,
  Switch: SwitchNode,
  Select: SelectNode,
  Alert: AlertNode,
  Accordion: AccordionNode,
  Item: ItemNode,
  Empty: EmptyNode,
  Table: TableNode,
  KeyValue: KeyValueNode,
  Stat: StatNode,
  Chart: ChartNode,
};
