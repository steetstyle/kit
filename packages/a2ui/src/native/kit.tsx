// Kit catalog components on native (@kit/ui-native). The basic catalog lives in ./index.tsx.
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
  Icon,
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
  Text,
  XAxis,
  type ChartConfig,
} from "@kit/ui-native";
import { cn } from "@kit/ui-native/lib/utils";
import * as Lucide from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import * as React from "react";
import { View, type ViewStyle } from "react-native";
import type { Action } from "../core/types.ts";
import { CHART_HEIGHT_CLASS, cellText, initials, pick } from "../react/kit.ts";
import { ICON_NAMES, safeMediaUrl, useInputValue, type Catalog, type NodeProps } from "../react/surface.tsx";

type Ctx = NodeProps["ctx"];
type Node = NodeProps["node"];

export const flexStyle = (node: Node): ViewStyle | undefined => (typeof node.weight === "number" ? { flexGrow: node.weight, flexBasis: 0, minWidth: 0 } : undefined);

export const a11yLabel = (ctx: Ctx, node: Node) => {
  const a = node["@accessibility"];
  return a?.label === undefined ? undefined : ctx.string(a.label);
};

/** @accessibility → React Native props: label, description as the hint, live region. */
export function a11yProps(ctx: Ctx, node: Node) {
  const a = node["@accessibility"];
  return {
    "aria-label": a?.label === undefined ? undefined : ctx.string(a.label),
    accessibilityHint: a?.description === undefined ? undefined : ctx.string(a.description),
    "aria-live": a?.live,
  } as const;
}

export const lucideIcon = (name: string): LucideIcon | undefined => {
  const key = ICON_NAMES[name as keyof typeof ICON_NAMES];
  return key ? ((Lucide as unknown as Record<string, LucideIcon>)[key] ?? undefined) : undefined;
};

const enumOf = <const T extends string>(values: readonly T[], v: unknown, fallback: T): T => ((values as readonly unknown[]).includes(v) ? (v as T) : fallback);
const words = (locale?: string) =>
  locale?.toLowerCase().startsWith("tr") ? { up: "Artış", down: "Azalış", loading: "Yükleniyor" } : { up: "Increase", down: "Decrease", loading: "Loading" };
const percent = (value: number, locale?: string) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(value);

/* ── Primitives ── */

function BadgeNode({ node, ctx }: NodeProps) {
  return (
    <Badge style={flexStyle(node)} tone={enumOf(["neutral", "brand", "positive", "warning", "negative", "info"], node.tone, "neutral")} appearance={enumOf(["soft", "solid"], node.appearance, "soft")}>
      <Text>{ctx.string(node.text)}</Text>
    </Badge>
  );
}

function AvatarNode({ node, ctx }: NodeProps) {
  const name = ctx.string(node.name);
  const url = node.url === undefined ? undefined : safeMediaUrl(ctx.string(node.url));
  return (
    <Avatar alt={name} size={enumOf(["sm", "md", "lg"], node.size, "md")} role="img" aria-label={name}>
      {url ? <AvatarImage source={{ uri: url }} /> : null}
      <AvatarFallback>
        <Text aria-hidden>{initials(name, ctx.processor.options.locale)}</Text>
      </AvatarFallback>
    </Avatar>
  );
}

function SpinnerNode({ node, ctx }: NodeProps) {
  const text = node.label === undefined ? words(ctx.processor.options.locale).loading : ctx.string(node.label);
  return <Spinner accessibilityLabel={text} role="progressbar" className="self-start" />;
}

function ProgressNode({ node, ctx }: NodeProps) {
  const locale = ctx.processor.options.locale;
  const max = ctx.number(node.max) ?? 100;
  const value = Math.max(0, Math.min(max, ctx.number(node.value) ?? 0));
  const share = max > 0 ? value / max : 0;
  const title = ctx.string(node.label);
  return (
    <View className="gap-1.5" style={flexStyle(node)}>
      <View className="flex-row justify-between gap-3" aria-hidden>
        <Text variant="label">{title}</Text>
        {ctx.boolean(node.showValue) ? <Text className="text-label text-on-surface-subtle">{percent(share, locale)}</Text> : null}
      </View>
      <Progress value={share * 100} role="progressbar" aria-label={title} accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100), text: percent(share, locale) }} />
    </View>
  );
}

function SkeletonNode({ node }: NodeProps) {
  const shape = enumOf(["line", "block", "circle"], node.shape, "line");
  if (shape === "circle") return <Skeleton aria-hidden className="size-control-md rounded-full" />;
  if (shape === "block") return <Skeleton aria-hidden className="h-24 w-full" style={flexStyle(node)} />;
  const lines = Math.max(1, Math.min(8, Number(node.lines ?? 1)));
  return (
    <View aria-hidden className="gap-2" style={flexStyle(node)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-4", i === lines - 1 && lines > 1 ? "w-2/3" : "w-full")} />
      ))}
    </View>
  );
}

function SwitchNode({ node, ctx }: NodeProps) {
  const [checked, setChecked] = useInputValue(ctx, node.value, ctx.boolean);
  const id = `a2ui-${ctx.surfaceId}-${node.id}${ctx.scope.base}`;
  const description = node.description === undefined ? undefined : ctx.string(node.description);
  return (
    <View className="flex-row items-start justify-between gap-3" style={flexStyle(node)}>
      <View className="min-w-0 flex-1 gap-0.5">
        <Label nativeID={id} onPress={() => setChecked(!checked)}>
          {ctx.string(node.label)}
        </Label>
        {description ? <Text className="text-caption text-on-surface-subtle">{description}</Text> : null}
      </View>
      <Switch checked={checked} onCheckedChange={setChecked} aria-labelledby={id} accessibilityHint={description} />
    </View>
  );
}

function SelectNode({ node, ctx }: NodeProps) {
  const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
  const options = ((node.options as { label: unknown; value: string }[]) ?? []).map((o) => ({ value: String(o.value), label: ctx.string(o.label) }));
  const current = options.find((o) => o.value === value);
  return (
    <Field label={ctx.string(node.label)} style={flexStyle(node)}>
      <Select value={current} onValueChange={(o) => setValue(o?.value ?? "")}>
        <SelectTrigger>
          <SelectValue placeholder={node.placeholder === undefined ? "" : ctx.string(node.placeholder)} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value} label={o.label} />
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
      <AccordionTrigger>
        <Text>{ctx.string(it.title)}</Text>
      </AccordionTrigger>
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
  const ItemIcon = typeof node.icon === "string" ? lucideIcon(ctx.string(node.icon)) : undefined;
  const avatar = node.avatar === undefined ? undefined : ctx.string(node.avatar);
  const title = ctx.string(node.title);
  const description = node.description === undefined ? undefined : ctx.string(node.description);
  const pressable = !!node.action;
  return (
    <Item
      variant={enumOf(["default", "outline", "muted"], node.variant, "default")}
      style={flexStyle(node)}
      onPress={pressable ? () => ctx.run(node.action as Action, node.id) : undefined}
      role={pressable ? "button" : undefined}
      aria-label={pressable ? [title, description].filter(Boolean).join(", ") : undefined}
    >
      {ItemIcon ? (
        <ItemMedia>
          <Icon as={ItemIcon} />
        </ItemMedia>
      ) : avatar ? (
        <Avatar alt="" size="sm" aria-hidden>
          <AvatarFallback>
            <Text>{initials(avatar, ctx.processor.options.locale)}</Text>
          </AvatarFallback>
        </Avatar>
      ) : null}
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
        {description ? <ItemDescription>{description}</ItemDescription> : null}
      </ItemContent>
      {typeof node.trailing === "string" ? <ItemActions>{ctx.child(node.trailing)}</ItemActions> : null}
    </Item>
  );
}

function EmptyNode({ node, ctx }: NodeProps) {
  const EmptyIcon = typeof node.icon === "string" ? lucideIcon(ctx.string(node.icon)) : undefined;
  const text = node.text === undefined ? undefined : ctx.string(node.text);
  return (
    <Empty style={flexStyle(node)}>
      <EmptyHeader>
        {EmptyIcon ? (
          <EmptyMedia>
            <Icon as={EmptyIcon} />
          </EmptyMedia>
        ) : null}
        <EmptyTitle role="heading">{ctx.string(node.title)}</EmptyTitle>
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
    <View style={flexStyle(node)} className="min-w-0">
      <DataTable aria-label={ctx.string(node.caption)} locale={locale} columns={columns} data={rows} pageSize={typeof node.pageSize === "number" ? node.pageSize : undefined} />
    </View>
  );
}

function KeyValueNode({ node, ctx }: NodeProps) {
  const items = (node.items as { label: unknown; value: unknown }[]) ?? [];
  return (
    <View style={flexStyle(node)} className="gap-2" role="list">
      {items.map((it, i) => {
        const k = ctx.string(it.label);
        const v = ctx.string(it.value);
        // One element per pair, so the label and value are read together.
        return (
          <View key={i} className="flex-row items-baseline justify-between gap-4" role="listitem" accessible aria-label={`${k}: ${v}`}>
            <Text className="text-on-surface-subtle">{k}</Text>
            <Text className="shrink text-right font-medium">{v}</Text>
          </View>
        );
      })}
    </View>
  );
}

function StatNode({ node, ctx }: NodeProps) {
  const w = words(ctx.processor.options.locale);
  const trend = ctx.value(node.trend);
  return (
    <View style={flexStyle(node)} className="min-w-0">
      <ChartStat
        label={ctx.string(node.label)}
        value={ctx.string(node.value)}
        delta={node.delta === undefined ? undefined : ctx.number(node.delta)}
        deltaLabel={node.deltaLabel === undefined ? undefined : ctx.string(node.deltaLabel)}
        trend={Array.isArray(trend) ? trend.map(Number).filter((x) => !Number.isNaN(x)) : undefined}
        increaseLabel={w.up}
        decreaseLabel={w.down}
        locale={ctx.processor.options.locale}
      />
    </View>
  );
}

const CHART_COLORS = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const;

function ChartNode({ node, ctx }: NodeProps) {
  const locale = ctx.processor.options.locale;
  const kind = enumOf(["bar", "line", "area", "pie", "donut"], node.kind, "bar");
  const x = String(node.x ?? "");
  const rows = rowsOf(ctx, node.data);
  const round = kind === "pie" || kind === "donut";
  const all = ((node.series as { key: string; label: unknown }[]) ?? []).map((s) => ({ key: String(s.key), label: ctx.string(s.label) }));
  const series = round ? all.slice(0, 1) : all;
  // The native chart takes plain numbers and strings only.
  const data = rows.map((r, i) => {
    const out: Record<string, string | number | null> = round ? { __slice: `c${i}` } : {};
    for (const [k, v] of Object.entries(r)) out[k] = typeof v === "number" || v === null ? v : cellText(v);
    return out;
  });
  const config: ChartConfig = round
    ? Object.fromEntries(rows.map((r, i) => [`c${i}`, { label: cellText(r[x]), color: CHART_COLORS[i % 5] }]))
    : Object.fromEntries(series.map((s, i) => [s.key, { label: s.label, color: CHART_COLORS[i % 5] }]));
  const title = ctx.string(node.title);
  const description = node.description === undefined ? undefined : ctx.string(node.description);
  const stack = node.stacked === true ? "a" : undefined;
  // Screen readers get the numbers in words: "Ekim: Satış 237, İade 35; Kasım: …".
  const summary = [
    title,
    description,
    rows.map((r) => `${cellText(r[x], locale)}: ${series.map((s) => `${series.length > 1 ? `${s.label} ` : ""}${cellText(r[s.key], locale)}`).join(", ")}`).join("; "),
  ]
    .filter(Boolean)
    .join(". ");
  const legend = round || series.length > 1 ? <ChartLegend content={<ChartLegendContent />} /> : null;
  // A flat list, not a fragment: the charts look for their axes among their direct children.
  const axis = [
    <CartesianGrid key="grid" vertical={false} />,
    <XAxis key="x" dataKey={x} tickLine={false} axisLine={false} />,
    <ChartTooltip key="tip" content={<ChartTooltipContent />} />,
    legend ? React.cloneElement(legend, { key: "legend" }) : null,
  ];
  return (
    <View style={flexStyle(node)} className="min-w-0 gap-2">
      <View className="gap-0.5" aria-hidden>
        <Text variant="label">{title}</Text>
        {description ? <Text className="text-caption text-on-surface-subtle">{description}</Text> : null}
      </View>
      <ChartContainer config={config} aria-label={summary} className={pick(CHART_HEIGHT_CLASS, node.height, "md")}>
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
    </View>
  );
}

export const nativeKitNodes: Catalog = {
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
