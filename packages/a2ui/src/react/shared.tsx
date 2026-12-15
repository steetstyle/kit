// Kit catalog components written once for web and native. @kit/ui and @kit/ui-native share names and props, so a
// node here takes the platform's components from a small adapter (KitUi) and differs only where the adapter says:
// how a press is wired, how text and icons are drawn, and the few parts with a platform-specific shape (the chart
// frame, the calendar, the tooltip, Kbd). A new Kit component usually needs only a node here and a spec in
// core/kit-components.ts.
import * as React from "react";
import type { Action, Component } from "../core/types.ts";
import { kitVariant } from "../core/kit-components.ts";
import { CHART_HEIGHT_CLASS, cellText, pick, SurfaceContext } from "./kit.ts";
import { useInputValue, type Catalog, type NodeProps } from "./surface.tsx";

// The adapter's components come from two packages with the same API but different prop types (DOM vs React Native).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type C = React.ComponentType<any>;

/** Parts both packages export under the same name with the same props. */
export const KIT_UI_PARTS = [
  "Button",
  "Toggle",
  "ButtonGroup",
  "Field",
  "Combobox",
  "InputOTP",
  "InputOTPGroup",
  "InputOTPSlot",
  "Collapsible",
  "CollapsibleTrigger",
  "CollapsibleContent",
  "Breadcrumb",
  "BreadcrumbList",
  "BreadcrumbItem",
  "BreadcrumbLink",
  "BreadcrumbPage",
  "BreadcrumbSeparator",
  "Pagination",
  "PaginationContent",
  "PaginationItem",
  "PaginationLink",
  "PaginationPrevious",
  "PaginationNext",
  "PaginationEllipsis",
  "Carousel",
  "CarouselContent",
  "CarouselItem",
  "CarouselPrevious",
  "CarouselNext",
  "AlertDialog",
  "AlertDialogTrigger",
  "AlertDialogContent",
  "AlertDialogHeader",
  "AlertDialogFooter",
  "AlertDialogTitle",
  "AlertDialogDescription",
  "AlertDialogAction",
  "AlertDialogCancel",
  "Drawer",
  "DrawerTrigger",
  "DrawerContent",
  "DrawerHeader",
  "DrawerTitle",
  "DrawerDescription",
  "Popover",
  "PopoverTrigger",
  "PopoverContent",
  "DropdownMenu",
  "DropdownMenuTrigger",
  "DropdownMenuContent",
  "DropdownMenuItem",
  "Sparkline",
  "FunnelSteps",
  "RetentionGrid",
  "ChartContainer",
  "ChartTooltip",
  "ChartTooltipContent",
  "ChartLegend",
  "ChartLegendContent",
  "BarChart",
  "LineChart",
  "AreaChart",
  "ComposedChart",
  "ScatterChart",
  "PieChart",
  "RadarChart",
  "FunnelChart",
  "Bar",
  "Line",
  "Area",
  "Scatter",
  "Pie",
  "Radar",
  "Funnel",
  "Cell",
  "LabelList",
  "CartesianGrid",
  "XAxis",
  "YAxis",
  "PolarGrid",
  "PolarAngleAxis",
  "ReferenceLine",
  "Candlestick",
] as const;
export type KitUiPart = (typeof KIT_UI_PARTS)[number];

export interface ChartFrameProps {
  node: Component;
  title: string;
  description?: string;
  /** The numbers as a table: a hidden table on web, a spoken summary on native. */
  columns: string[];
  rows: string[][];
  className: string;
  config: Record<string, { label: string; color: string }>;
  children: React.ReactNode;
}

export interface KitUi extends Record<KitUiPart, C> {
  platform: "web" | "native";
  /** A plain box: div / View. */
  Box: C;
  /** A run of text: span / Text (inside a Button it takes the button's text style). */
  Txt: C;
  /** An icon by basic catalog name, decorative. */
  icon: (name: unknown, className?: string) => React.ReactNode;
  /** Press handler props: onClick / onPress. */
  press: (fn: () => void) => Record<string, unknown>;
  /** Press handler props for a link (web keeps it keyboard reachable with href). */
  link: (fn: () => void) => Record<string, unknown>;
  /** Press handler props for a menu item: onSelect / onPress. */
  select: (fn: () => void) => Record<string, unknown>;
  /** Flex share from `weight`. */
  flexStyle: (node: Component) => unknown;
  /** Key caps of a shortcut, read as one text ("Ctrl + K"): kbd on web, drawn keys on native. */
  Kbd: React.ComponentType<{ keys: string[]; style?: unknown }>;
  /** An icon button with a tip: a tooltip on web; on native the tip is the button's name. */
  Tip: React.ComponentType<{ text: string; children: React.ReactElement }>;
  /** A single-day calendar taking and giving a Date. */
  DayPicker: React.ComponentType<{ value?: Date; onChange: (d: Date | undefined) => void; locale?: string; label: string }>;
  /** Title, picture and accessible data of a chart. */
  ChartFrame: React.ComponentType<ChartFrameProps>;
}

type Ctx = NodeProps["ctx"];
const tr = (ctx: Ctx) => ctx.processor.options.locale?.toLowerCase().startsWith("tr") ?? false;
/** Words the renderer adds itself, in the surface's language. */
export const uiWords = (ctx: Ctx) =>
  tr(ctx)
    ? { breadcrumb: "Sayfa yolu", pagination: "Sayfalar", previous: "Önceki", next: "Sonraki", morePages: "Diğer sayfalar", previousSlide: "Önceki", nextSlide: "Sonraki", cancel: "Vazgeç", conversion: "dönüşüm", dropped: "kişi ayrıldı", largestDrop: "En büyük kayıp", cohort: "Grup", size: "Kişi", open: "Açılış", high: "En yüksek", low: "En düşük", close: "Kapanış", page: "Sayfa" }
    : { breadcrumb: "Breadcrumb", pagination: "Pagination", previous: "Previous", next: "Next", morePages: "More pages", previousSlide: "Previous slide", nextSlide: "Next slide", cancel: "Cancel", conversion: "conversion", dropped: "dropped", largestDrop: "Largest drop", cohort: "Cohort", size: "Users", open: "Open", high: "High", low: "Low", close: "Close", page: "Page" };

const optional = (ctx: Ctx, v: unknown) => (v === undefined || v === null ? undefined : ctx.string(v));
const enumOf = <const T extends string>(values: readonly T[], v: unknown, fallback: T): T => ((values as readonly unknown[]).includes(v) ? (v as T) : fallback);
type Row = Record<string, unknown>;
const rowsOf = (ctx: Ctx, v: unknown): Row[] => {
  const r = ctx.value(v);
  return Array.isArray(r) ? (r.filter((x) => x && typeof x === "object") as Row[]) : [];
};
const pad = (n: number) => String(n).padStart(2, "0");
const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDay = (v: string) => (/^\d{4}-\d{2}-\d{2}/.test(v) ? new Date(`${v.slice(0, 10)}T00:00:00`) : undefined);

export const CHART_COLORS = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const;

/** Kit catalog components drawn with the platform's Kit package. */
export function createSharedNodes(ui: KitUi): Catalog {
  const { Box, Txt } = ui;

  /** The trigger button an overlay draws for itself: its label names it, also when only the icon shows. */
  function TriggerButton({ ctx, spec, ...rest }: { ctx: Ctx; spec: unknown } & Record<string, unknown>) {
    const t = (spec ?? {}) as { label?: unknown; icon?: unknown; variant?: unknown; iconOnly?: unknown };
    const label = ctx.string(t.label);
    const iconOnly = t.iconOnly === true && t.icon !== undefined;
    return (
      <ui.Button variant={kitVariant("button", "variant", t.variant, "outline")} size={iconOnly ? "icon" : "md"} aria-label={iconOnly ? label : undefined} {...rest}>
        {t.icon === undefined ? null : ui.icon(ctx.string(t.icon))}
        {iconOnly ? null : <Txt>{label}</Txt>}
      </ui.Button>
    );
  }

  /* ── Primitives ── */

  function KbdNode({ node, ctx }: NodeProps) {
    return <ui.Kbd keys={ctx.strings(node.keys)} style={ui.flexStyle(node)} />;
  }

  function ToggleNode({ node, ctx }: NodeProps) {
    const [pressed, setPressed] = useInputValue(ctx, node.value, ctx.boolean);
    const label = ctx.string(node.label);
    const iconOnly = node.iconOnly === true && node.icon !== undefined;
    return (
      <ui.Toggle
        style={ui.flexStyle(node)}
        variant={kitVariant("toggle", "variant", node.variant)}
        size={kitVariant("toggle", "size", node.size)}
        pressed={pressed}
        onPressedChange={(v: boolean) => {
          setPressed(v);
          if (node.action) ctx.run(node.action as Action, node.id);
        }}
        aria-label={iconOnly ? label : undefined}
      >
        {node.icon === undefined ? null : ui.icon(ctx.string(node.icon))}
        {iconOnly ? null : <Txt>{label}</Txt>}
      </ui.Toggle>
    );
  }

  function ButtonGroupNode({ node, ctx }: NodeProps) {
    const items = (node.items as { label: unknown; icon?: unknown; iconOnly?: unknown; action?: Action }[]) ?? [];
    const variant = enumOf(["outline", "secondary"], node.variant, "outline");
    return (
      <ui.ButtonGroup aria-label={ctx.string(node.label)} orientation={kitVariant("button-group", "orientation", node.orientation)} style={ui.flexStyle(node)}>
        {items.map((it, i) => {
          const label = ctx.string(it.label);
          const iconOnly = it.iconOnly === true && it.icon !== undefined;
          return (
            <ui.Button key={i} variant={variant} size={iconOnly ? "icon" : "md"} aria-label={iconOnly ? label : undefined} {...ui.press(() => ctx.run(it.action, node.id))}>
              {it.icon === undefined ? null : ui.icon(ctx.string(it.icon))}
              {iconOnly ? null : <Txt>{label}</Txt>}
            </ui.Button>
          );
        })}
      </ui.ButtonGroup>
    );
  }

  /* ── Inputs ── */

  function ComboboxNode({ node, ctx }: NodeProps) {
    const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
    const options = ((node.options as { label: unknown; value: string }[]) ?? []).map((o) => ({ value: String(o.value), label: ctx.string(o.label) }));
    return (
      <ui.Field label={ctx.string(node.label)} error={value ? ctx.failedChecks(node)[0] : undefined} style={ui.flexStyle(node)}>
        <ui.Combobox
          options={options}
          value={value || undefined}
          onValueChange={(v: string | undefined) => setValue(v ?? "")}
          placeholder={optional(ctx, node.placeholder)}
          searchPlaceholder={optional(ctx, node.searchPlaceholder)}
          emptyText={optional(ctx, node.emptyText)}
        />
      </ui.Field>
    );
  }

  function CalendarNode({ node, ctx }: NodeProps) {
    const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
    return (
      <Box style={ui.flexStyle(node)} className="self-start">
        <ui.DayPicker
          label={ctx.string(node.label)}
          locale={ctx.processor.options.locale}
          value={parseDay(value)}
          onChange={(d) => {
            setValue(d ? isoDay(d) : "");
            if (d && node.action) ctx.run(node.action as Action, node.id);
          }}
        />
      </Box>
    );
  }

  function CodeInputNode({ node, ctx }: NodeProps) {
    const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
    const length = node.length === "4" || node.length === 4 ? 4 : 6;
    const half = length / 2;
    const group = (from: number) => (
      <ui.InputOTPGroup>
        {Array.from({ length: half }, (_, i) => (
          <ui.InputOTPSlot key={i} index={from + i} />
        ))}
      </ui.InputOTPGroup>
    );
    return (
      <ui.Field label={ctx.string(node.label)} description={optional(ctx, node.description)} error={value.length === length ? ctx.failedChecks(node)[0] : undefined} style={ui.flexStyle(node)}>
        <ui.InputOTP
          maxLength={length}
          value={value}
          pattern="^\d+$"
          onChange={(v: string) => setValue(v)}
          onComplete={() => node.action && ctx.run(node.action as Action, node.id)}
        >
          {group(0)}
          {group(half)}
        </ui.InputOTP>
      </ui.Field>
    );
  }

  /* ── Components ── */

  function CollapsibleNode({ node, ctx }: NodeProps) {
    const [open, setOpen] = React.useState(node.open === true);
    return (
      <ui.Collapsible open={open} onOpenChange={setOpen} style={ui.flexStyle(node)}>
        <ui.CollapsibleTrigger asChild>
          <ui.Button variant="ghost" className="self-start">
            {ui.icon(open ? "expandLess" : "expandMore")}
            <Txt>{ctx.string(node.title)}</Txt>
          </ui.Button>
        </ui.CollapsibleTrigger>
        <ui.CollapsibleContent>{ctx.child(node.child)}</ui.CollapsibleContent>
      </ui.Collapsible>
    );
  }

  function BreadcrumbNode({ node, ctx }: NodeProps) {
    const items = (node.items as { label: unknown; action?: Action }[]) ?? [];
    return (
      <ui.Breadcrumb aria-label={optional(ctx, node.label) ?? uiWords(ctx).breadcrumb} style={ui.flexStyle(node)}>
        <ui.BreadcrumbList>
          {items.flatMap((it, i) => {
            const last = i === items.length - 1;
            const label = ctx.string(it.label);
            const item = (
              <ui.BreadcrumbItem key={`i${i}`}>
                {last || !it.action ? <ui.BreadcrumbPage aria-current={last ? "page" : undefined}>{label}</ui.BreadcrumbPage> : <ui.BreadcrumbLink {...ui.link(() => ctx.run(it.action, node.id))}><Txt>{label}</Txt></ui.BreadcrumbLink>}
              </ui.BreadcrumbItem>
            );
            return last ? [item] : [item, <ui.BreadcrumbSeparator key={`s${i}`} />];
          })}
        </ui.BreadcrumbList>
      </ui.Breadcrumb>
    );
  }

  /** Page numbers around the current one, with gaps: 1 … 4 5 6 … 12. */
  const pageList = (page: number, pages: number): (number | "gap")[] => {
    const keep = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
    const out: (number | "gap")[] = [];
    let last = 0;
    for (const p of [...keep].sort((a, z) => a - z)) {
      if (p - last > 1) out.push("gap");
      out.push(p);
      last = p;
    }
    return out;
  };

  function PaginationNode({ node, ctx }: NodeProps) {
    const w = uiWords(ctx);
    const pages = Math.max(1, Math.floor(ctx.number(node.pages) ?? 1));
    const [page, setPage] = useInputValue(ctx, node.page, (v) => Math.min(pages, Math.max(1, Math.floor(ctx.number(v) ?? 1))));
    const go = (p: number) => () => {
      if (p < 1 || p > pages || p === page) return;
      setPage(p);
      if (node.action) ctx.run(node.action as Action, node.id);
    };
    return (
      <ui.Pagination aria-label={optional(ctx, node.label) ?? w.pagination} style={ui.flexStyle(node)}>
        <ui.PaginationContent>
          <ui.PaginationItem>
            <ui.PaginationPrevious aria-disabled={page <= 1 ? true : undefined} {...ui.link(go(page - 1))}>
              {w.previous}
            </ui.PaginationPrevious>
          </ui.PaginationItem>
          {pageList(page, pages).map((p, i) => (
            <ui.PaginationItem key={i}>
              {p === "gap" ? (
                <ui.PaginationEllipsis label={w.morePages} />
              ) : (
                <ui.PaginationLink isActive={p === page} aria-label={`${w.page} ${p}`} {...ui.link(go(p))}>
                  <Txt>{String(p)}</Txt>
                </ui.PaginationLink>
              )}
            </ui.PaginationItem>
          ))}
          <ui.PaginationItem>
            <ui.PaginationNext aria-disabled={page >= pages ? true : undefined} {...ui.link(go(page + 1))}>
              {w.next}
            </ui.PaginationNext>
          </ui.PaginationItem>
        </ui.PaginationContent>
      </ui.Pagination>
    );
  }

  function CarouselNode({ node, ctx }: NodeProps) {
    const w = uiWords(ctx);
    return (
      <Box style={ui.flexStyle(node)}>
        <ui.Carousel aria-label={ctx.string(node.label)}>
          <ui.CarouselContent>
            {ctx.children(node.children).map((c, i) => (
              <ui.CarouselItem key={i}>{c}</ui.CarouselItem>
            ))}
          </ui.CarouselContent>
          {/* The buttons sit under the slides, not outside them: a surface has no room at its sides. */}
          <Box className="flex-row justify-end gap-2 pt-3">
            <ui.CarouselPrevious aria-label={w.previousSlide} className={ui.platform === "web" ? "static translate-y-0" : undefined} />
            <ui.CarouselNext aria-label={w.nextSlide} className={ui.platform === "web" ? "static translate-y-0" : undefined} />
          </Box>
        </ui.Carousel>
      </Box>
    );
  }

  function ConfirmDialogNode({ node, ctx }: NodeProps) {
    const text = optional(ctx, node.text);
    return (
      <ui.AlertDialog>
        <ui.AlertDialogTrigger asChild>
          <TriggerButton ctx={ctx} spec={node.trigger} className="self-start" style={ui.flexStyle(node)} />
        </ui.AlertDialogTrigger>
        <ui.AlertDialogContent>
          <SurfaceContext.Provider value="popover">
            <ui.AlertDialogHeader>
              <ui.AlertDialogTitle>{ctx.string(node.title)}</ui.AlertDialogTitle>
              {text ? <ui.AlertDialogDescription>{text}</ui.AlertDialogDescription> : null}
            </ui.AlertDialogHeader>
            <ui.AlertDialogFooter>
              <ui.AlertDialogCancel>
                <Txt>{optional(ctx, node.cancel) ?? uiWords(ctx).cancel}</Txt>
              </ui.AlertDialogCancel>
              <ui.AlertDialogAction variant={node.destructive === true ? "destructive" : "primary"} {...ui.press(() => ctx.run(node.action as Action, node.id))}>
                <Txt>{ctx.string(node.confirm)}</Txt>
              </ui.AlertDialogAction>
            </ui.AlertDialogFooter>
          </SurfaceContext.Provider>
        </ui.AlertDialogContent>
      </ui.AlertDialog>
    );
  }

  function DrawerNode({ node, ctx }: NodeProps) {
    const description = optional(ctx, node.description);
    return (
      <ui.Drawer direction={node.side === "end" ? "right" : "bottom"}>
        <ui.DrawerTrigger asChild>
          <TriggerButton ctx={ctx} spec={node.trigger} className="self-start" style={ui.flexStyle(node)} />
        </ui.DrawerTrigger>
        <ui.DrawerContent>
          <SurfaceContext.Provider value="popover">
            <ui.DrawerHeader>
              <ui.DrawerTitle>{ctx.string(node.title)}</ui.DrawerTitle>
              {description ? <ui.DrawerDescription>{description}</ui.DrawerDescription> : null}
            </ui.DrawerHeader>
            <Box className="px-4 pb-6">{ctx.child(node.child)}</Box>
          </SurfaceContext.Provider>
        </ui.DrawerContent>
      </ui.Drawer>
    );
  }

  function PopoverNode({ node, ctx }: NodeProps) {
    const title = ctx.string(node.title);
    return (
      <ui.Popover>
        <ui.PopoverTrigger asChild>
          <TriggerButton ctx={ctx} spec={node.trigger} className="self-start" style={ui.flexStyle(node)} />
        </ui.PopoverTrigger>
        <ui.PopoverContent aria-label={title} align="start" className="w-72">
          <SurfaceContext.Provider value="popover">
            <Box className="gap-2">
              <Txt className="text-label font-medium text-on-surface">{title}</Txt>
              {ctx.child(node.child)}
            </Box>
          </SurfaceContext.Provider>
        </ui.PopoverContent>
      </ui.Popover>
    );
  }

  function MenuNode({ node, ctx }: NodeProps) {
    const items = (node.items as { label: unknown; icon?: unknown; destructive?: unknown; action?: Action }[]) ?? [];
    return (
      <ui.DropdownMenu>
        <ui.DropdownMenuTrigger asChild>
          <TriggerButton ctx={ctx} spec={{ iconOnly: true, ...(node.trigger as object) }} className="self-start" style={ui.flexStyle(node)} />
        </ui.DropdownMenuTrigger>
        <ui.DropdownMenuContent align="start" className="w-56">
          {items.map((it, i) => (
            <ui.DropdownMenuItem key={i} variant={it.destructive === true ? "destructive" : "default"} {...ui.select(() => ctx.run(it.action, node.id))}>
              {it.icon === undefined ? null : ui.icon(ctx.string(it.icon))}
              <Txt>{ctx.string(it.label)}</Txt>
            </ui.DropdownMenuItem>
          ))}
        </ui.DropdownMenuContent>
      </ui.DropdownMenu>
    );
  }

  function TooltipNode({ node, ctx }: NodeProps) {
    const text = ctx.string(node.text);
    return (
      <ui.Tip text={text}>
        <ui.Button variant={enumOf(["ghost", "outline", "secondary"], node.variant, "ghost")} size="icon" aria-label={text} className="self-start" style={ui.flexStyle(node)} {...ui.press(() => ctx.run(node.action as Action, node.id))}>
          {ui.icon(ctx.string(node.icon))}
        </ui.Button>
      </ui.Tip>
    );
  }

  /* ── Data display ── */

  function SparklineNode({ node, ctx }: NodeProps) {
    const data = ctx.value(node.data);
    const values = Array.isArray(data) ? data.map(Number).filter((x) => !Number.isNaN(x)) : [];
    return <ui.Sparkline data={values} area={node.area === true} aria-label={ctx.string(node.label)} />;
  }

  function FunnelStepsNode({ node, ctx }: NodeProps) {
    const w = uiWords(ctx);
    const steps = rowsOf(ctx, node.steps).map((r) => ({ label: ctx.string(r.label), value: Number(ctx.value(r.value)) || 0 }));
    const title = ctx.string(node.title);
    return (
      <Box className="gap-3" style={ui.flexStyle(node)}>
        <Txt className="text-label font-medium text-on-surface" role="heading" aria-level={3}>
          {title}
        </Txt>
        <ui.FunnelSteps steps={steps} conversionLabel={optional(ctx, node.conversionLabel) ?? w.conversion} dropLabel={optional(ctx, node.dropLabel) ?? w.dropped} largestDropLabel={optional(ctx, node.largestDropLabel) ?? w.largestDrop} />
      </Box>
    );
  }

  function RetentionNode({ node, ctx }: NodeProps) {
    const w = uiWords(ctx);
    const cohorts = rowsOf(ctx, node.cohorts).map((r) => ({
      label: ctx.string(r.label),
      size: Number(ctx.value(r.size)) || 0,
      values: (Array.isArray(r.values) ? r.values : []).map((v) => (v === null || v === undefined ? null : Number(v))),
    }));
    const title = ctx.string(node.title);
    return (
      <Box className="gap-3" style={ui.flexStyle(node)}>
        <Txt className="text-label font-medium text-on-surface" role="heading" aria-level={3}>
          {title}
        </Txt>
        <ui.RetentionGrid cohorts={cohorts} periods={ctx.strings(node.periods)} cohortLabel={optional(ctx, node.cohortLabel) ?? w.cohort} sizeLabel={optional(ctx, node.sizeLabel) ?? w.size} />
      </Box>
    );
  }

  function ChartNode({ node, ctx }: NodeProps) {
    const m = chartModel(ctx, node);
    const w = uiWords(ctx);
    const locale = ctx.processor.options.locale;
    const { kind, x, series, data } = m;
    const curve = node.curve === "linear" ? "linear" : node.curve === "step" ? "step" : "monotone";
    const stack = node.stacked === true ? "a" : undefined;
    const negative = stack !== undefined && m.rows.some((r) => series.some((s) => Number(r[s.key]) < 0));
    const showY = typeof node.yAxis === "boolean" ? node.yAxis : kind === "scatter" || kind === "candles";
    const ref = node.reference as { value?: unknown; label?: unknown } | undefined;
    const refValue = ref ? ctx.number(ref.value) : undefined;
    const tooltip = <ui.ChartTooltip key="tip" content={<ui.ChartTooltipContent hideLabel={m.round} />} />;
    const legend = (m.round && kind !== "funnel") || (series.length > 1 && kind !== "scatter") ? <ui.ChartLegend key="legend" content={<ui.ChartLegendContent />} /> : null;
    const reference = refValue === undefined ? null : <ui.ReferenceLine key="ref" y={refValue} strokeDasharray="4 4" label={optional(ctx, ref?.label)} />;
    const xAxis = <ui.XAxis key="x" dataKey={x} tickLine={false} axisLine={false} />;
    const yAxis = showY ? <ui.YAxis key="y" tickLine={false} axisLine={false} width={40} /> : null;
    const grid = <ui.CartesianGrid key="grid" vertical={false} />;
    const color = (k: string) => `var(--color-${k})`;
    const mark = (s: ChartSeries, as: "bar" | "line" | "area") =>
      as === "line" ? (
        <ui.Line key={s.key} dataKey={s.key} type={curve} stroke={color(s.key)} strokeWidth={2} dot={false} strokeDasharray={s.dashed ? "4 4" : undefined} />
      ) : as === "area" ? (
        <ui.Area key={s.key} dataKey={s.key} type={curve} stroke={color(s.key)} fill={color(s.key)} fillOpacity={0.2} stackId={stack} />
      ) : (
        <ui.Bar key={s.key} dataKey={s.key} fill={color(s.key)} radius={stack ? 0 : 4} stackId={stack} />
      );
    // Flat child lists, not fragments: the native charts look for their parts among their direct children.
    let chart: React.ReactNode;
    switch (kind) {
      case "horizontalBar":
        chart = (
          <ui.BarChart data={data} layout="vertical" accessibilityLayer>
            {[<ui.CartesianGrid key="grid" horizontal={false} />, <ui.XAxis key="x" type="number" hide />, <ui.YAxis key="y" type="category" dataKey={x} tickLine={false} axisLine={false} width={72} />, tooltip, legend, ...series.map((s) => mark(s, "bar")), reference]}
          </ui.BarChart>
        );
        break;
      case "line":
        chart = (
          <ui.LineChart data={data} accessibilityLayer>
            {[grid, xAxis, yAxis, tooltip, legend, ...series.map((s) => mark(s, "line")), reference]}
          </ui.LineChart>
        );
        break;
      case "area":
        chart = (
          <ui.AreaChart data={data} accessibilityLayer stackOffset={negative ? "sign" : undefined}>
            {[grid, xAxis, yAxis, tooltip, legend, ...series.map((s) => mark(s, "area")), reference]}
          </ui.AreaChart>
        );
        break;
      case "composed":
        chart = (
          <ui.ComposedChart data={data} accessibilityLayer>
            {[grid, xAxis, yAxis, tooltip, legend, ...series.map((s) => mark(s, s.type ?? "bar")), reference]}
          </ui.ComposedChart>
        );
        break;
      case "candles": {
        const o = (node.ohlc ?? {}) as Record<string, string>;
        // The axis spans every high and low (the candles' wicks), with a little room, not only the lines' values.
        const prices = m.rows.flatMap((r) => [r[o.high ?? "high"], r[o.low ?? "low"]]).map(Number).filter((v) => !Number.isNaN(v));
        const span = prices.length ? Math.max(...prices) - Math.min(...prices) || 1 : 1;
        const unit = span > 2 ? 1 : span > 0.2 ? 0.1 : 0.01; // round ends, so the ticks are round numbers
        const domain = prices.length ? [Math.floor((Math.min(...prices) - span * 0.1) / unit) * unit, Math.ceil((Math.max(...prices) + span * 0.1) / unit) * unit] : ["auto", "auto"];
        chart = (
          <ui.ComposedChart data={data} accessibilityLayer>
            {[
              grid,
              xAxis,
              <ui.YAxis key="y" domain={domain} orientation="right" hide={!showY} tickLine={false} axisLine={false} width={44} />,
              tooltip,
              <ui.Candlestick key="candles" open={o.open ?? "open"} high={o.high ?? "high"} low={o.low ?? "low"} close={o.close ?? "close"} />,
              ...series.map((s) => mark(s, "line")),
              reference,
            ]}
          </ui.ComposedChart>
        );
        break;
      }
      case "scatter": {
        const s = series[0];
        chart = (
          <ui.ScatterChart accessibilityLayer>
            {[
              <ui.CartesianGrid key="grid" />,
              <ui.XAxis key="x" type="number" dataKey={x} name={m.xLabel} tickLine={false} />,
              <ui.YAxis key="y" type="number" dataKey={m.y} name={m.yLabel} tickLine={false} width={40} />,
              tooltip,
              s ? <ui.Scatter key={s.key} name={s.label} data={data} fill={color(s.key)} /> : null,
              reference,
            ]}
          </ui.ScatterChart>
        );
        break;
      }
      case "radar":
        chart = (
          <ui.RadarChart data={data} accessibilityLayer>
            {[<ui.PolarGrid key="grid" />, <ui.PolarAngleAxis key="a" dataKey={x} />, tooltip, legend, ...series.map((s) => <ui.Radar key={s.key} dataKey={s.key} fill={color(s.key)} stroke={color(s.key)} fillOpacity={0.3} />)]}
          </ui.RadarChart>
        );
        break;
      case "funnel":
        chart = (
          <ui.FunnelChart accessibilityLayer>
            {[
              tooltip,
              series[0] ? (
                <ui.Funnel key="f" data={data} dataKey={series[0].key} nameKey="__slice" isAnimationActive={false}>
                  {[...data.map((_, i) => <ui.Cell key={i} fill={color(`c${i}`)} />), <ui.LabelList key="l" position="right" dataKey="__label" />]}
                </ui.Funnel>
              ) : null,
            ]}
          </ui.FunnelChart>
        );
        break;
      case "pie":
      case "donut":
        chart = (
          <ui.PieChart accessibilityLayer>
            {[
              tooltip,
              legend,
              series[0] ? (
                <ui.Pie key="p" data={data} dataKey={series[0].key} nameKey="__slice" innerRadius={kind === "donut" ? "55%" : 0} paddingAngle={kind === "donut" ? 2 : 0}>
                  {data.map((_, i) => (
                    <ui.Cell key={i} fill={color(`c${i}`)} />
                  ))}
                </ui.Pie>
              ) : null,
            ]}
          </ui.PieChart>
        );
        break;
      default:
        chart = (
          <ui.BarChart data={data} accessibilityLayer stackOffset={negative ? "sign" : undefined}>
            {[grid, xAxis, yAxis, negative ? <ui.ReferenceLine key="zero" y={0} /> : null, tooltip, legend, ...series.map((s) => mark(s, "bar")), reference]}
          </ui.BarChart>
        );
    }
    // The same numbers as a table: what a screen reader reads instead of the picture.
    const ohlc = (node.ohlc ?? {}) as Record<string, string>;
    const extra = kind === "candles" ? [ohlc.open ?? "open", ohlc.high ?? "high", ohlc.low ?? "low", ohlc.close ?? "close"] : kind === "scatter" ? [m.y] : [];
    const columns = [m.xLabel, ...(kind === "candles" ? [w.open, w.high, w.low, w.close] : kind === "scatter" ? [m.yLabel] : []), ...(kind === "scatter" ? [] : series.map((s) => s.label))];
    const rows = m.rows.map((r) => [cellText(r[x], locale), ...extra.map((k) => cellText(r[k], locale)), ...(kind === "scatter" ? [] : series.map((s) => cellText(r[s.key], locale)))]);
    return (
      <ui.ChartFrame node={node} title={ctx.string(node.title)} description={optional(ctx, node.description)} columns={columns} rows={rows} className={pick(CHART_HEIGHT_CLASS, node.height, "md")} config={m.config}>
        {chart}
      </ui.ChartFrame>
    );
  }

  return {
    Kbd: KbdNode,
    // Runs in the processor (runAppCalls); nothing to draw.
    AppCall: () => null,
    // Its graph runs in the processor's decision engine; nothing to draw.
    Decisions: () => null,
    Show: ({ node, ctx }: NodeProps) => <>{ctx.boolean(node.when) ? ctx.child(node.child) : node.else ? ctx.child(node.else) : null}</>,
    Toggle: ToggleNode,
    ButtonGroup: ButtonGroupNode,
    Combobox: ComboboxNode,
    Calendar: CalendarNode,
    CodeInput: CodeInputNode,
    Collapsible: CollapsibleNode,
    Breadcrumb: BreadcrumbNode,
    Pagination: PaginationNode,
    Carousel: CarouselNode,
    ConfirmDialog: ConfirmDialogNode,
    Drawer: DrawerNode,
    Popover: PopoverNode,
    Menu: MenuNode,
    Tooltip: TooltipNode,
    Sparkline: SparklineNode,
    FunnelSteps: FunnelStepsNode,
    Retention: RetentionNode,
    Chart: ChartNode,
  };
}

interface ChartSeries {
  key: string;
  label: string;
  type?: "bar" | "line" | "area";
  dashed?: boolean;
}

const CHART_KINDS = ["bar", "horizontalBar", "line", "area", "composed", "pie", "donut", "radar", "scatter", "funnel", "candles"] as const;

/**
 * What a Chart node draws: rows as plain numbers and strings (the native chart takes nothing else), at most five
 * series (the theme's chart colours), and slices keyed c0, c1 … for pie, donut and funnel so any category name
 * (Turkish, with spaces) works as a colour variable.
 */
export function chartModel(ctx: Ctx, node: Component) {
  const locale = ctx.processor.options.locale;
  const kind = enumOf(CHART_KINDS, node.kind, "bar");
  const x = String(node.x ?? "");
  const y = String(node.y ?? "");
  const rows = rowsOf(ctx, node.data);
  const round = kind === "pie" || kind === "donut" || kind === "funnel";
  const all = ((node.series as Partial<ChartSeries & { label: unknown }>[]) ?? []).slice(0, 5).map(
    (s): ChartSeries => ({ key: String(s.key), label: ctx.string(s.label), type: s.type === "line" || s.type === "area" || s.type === "bar" ? s.type : undefined, dashed: s.dashed === true }),
  );
  const series = round || kind === "scatter" ? all.slice(0, 1) : all;
  const data = rows.map((r, i) => {
    const out: Record<string, string | number | null> = round ? { __slice: `c${i}`, __label: cellText(r[x], locale) } : {};
    for (const [k, v] of Object.entries(r)) out[k] = typeof v === "number" || v === null ? v : cellText(v);
    return out;
  });
  const config: Record<string, { label: string; color: string }> = round
    ? Object.fromEntries(rows.map((r, i) => [`c${i}`, { label: cellText(r[x], locale), color: CHART_COLORS[i % 5] }]))
    : Object.fromEntries(series.map((s, i) => [s.key, { label: s.label, color: CHART_COLORS[i % 5] }]));
  const xLabel = node.xLabel === undefined ? x : ctx.string(node.xLabel);
  const yLabel = node.yLabel === undefined ? y : ctx.string(node.yLabel);
  return { kind, x, y, xLabel, yLabel, rows, data, series, config, round };
}
