"use client";

// A2UI basic catalog drawn with @kit/ui (web).
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  DatePicker,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  AspectRatio,
  Field,
  Input,
  InputGroup,
  InputGroupInput,
  InputGroupText,
  Label,
  RadioGroup,
  RadioGroupItem,
  Separator,
  Skeleton,
  Slider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  ToggleGroup,
  ToggleGroupItem,
  cn,
} from "@kit/ui";
import * as Lucide from "lucide-react";
import * as React from "react";
import type { Action } from "../core/types.ts";
import { normalizeHeadings, parseMarkdown, type Block, type Inline } from "../core/markdown.ts";
import { BASIC_TEXT_VARIANT, HEADING_LEVEL, kitButton, type TextStyle } from "../core/kit-catalog.ts";
import { ICON_SIZE_CLASS, layoutClasses, PADDING_CLASS, pick, SurfaceContext, TEXT_ALIGN_CLASS, TEXT_STYLE_CLASS, useChildSurface, useToneClass } from "../react/kit.ts";
import { useA2uiRenderers } from "../react/provider.tsx";
import { ALIGN, checkFunctions, ICON_NAMES, JUSTIFY, safeMediaUrl, stepOf, useInputValue, useSurfaceTree, type Catalog, type NodeProps, type SurfaceProps } from "../react/surface.tsx";
import { a11yLabel as label, flexStyle, lucideIcon, useA11y, webKitNodes } from "./kit.tsx";
import { webSharedNodes } from "./ui.tsx";

export { MessageProcessor } from "../core/processor.ts";
export { describeKitCatalog, KIT_CATALOG_ID, KIT_COMPONENTS, KIT_PATTERNS, kitCatalogJson } from "../core/kit-catalog.ts";
export type { Catalog, NodeProps } from "../react/surface.tsx";
export { A2uiProvider } from "./provider.tsx";
export { defineA2uiComponent, useA2ui, useA2uiCatalogJson, useA2uiCatalogText, useA2uiFunctions, useA2uiProcessor, type A2uiComponent, type A2uiConnections, type A2uiProviderProps } from "../react/provider.tsx";
export { useInputValue, type RenderContext } from "../react/surface.tsx";
export { DecisionsInspector, type DecisionsInspectorProps } from "./decisions.tsx";
export { DecisionFlow, type DecisionFlowDensity, type DecisionFlowMode, type DecisionFlowProps } from "./decision-flow.tsx";
export {
  useDecisionFlow,
  buildFlow,
  flowWords,
  pathThrough,
  summaryOf,
  onlyPath,
  whatIf,
  counterfactuals,
  suggestionsFor,
  counterfactualWords,
  seek,
  thresholdsIn,
  type Counterfactual,
  type Threshold,
  type Suggestion,
  type FlowModel,
  type FlowStep,
  type FlowNode,
  type WhatIfEvaluate,
  type WhatIfResult,
} from "../react/decision-flow.ts";
export { useDecisionEngine, useSurfaceDecisions } from "../react/decisions-model.ts";
export { DecisionEngine, describeDecisionLanguage, type DecisionGraph, type JournalEntry, type Operation } from "@kit/decisions";

function InlineNodes({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((n, i) =>
        n.type === "text" ? (
          <React.Fragment key={i}>{n.text}</React.Fragment>
        ) : n.type === "code" ? (
          <code key={i} className="rounded-sm bg-surface-3 px-1 font-mono text-code">
            {n.text}
          </code>
        ) : n.type === "link" ? (
          <a key={i} href={n.href} target="_blank" rel="noopener noreferrer" className="text-on-surface-brand underline hover:text-on-surface-brand-hover">
            <InlineNodes nodes={n.children} />
          </a>
        ) : n.type === "strong" ? (
          <strong key={i} className="font-semibold">
            <InlineNodes nodes={n.children} />
          </strong>
        ) : (
          <em key={i}>
            <InlineNodes nodes={n.children} />
          </em>
        ),
      )}
    </>
  );
}

const HEADING = { 1: "text-heading-lg", 2: "text-heading-md", 3: "text-heading-sm", 4: "text-heading-sm", 5: "text-label", 6: "text-label" } as const;

/** Markdown text as A2UI's Text component renders it. Exported for chat messages. */
export function Markdown({ text, className, headingLevel = 2 }: { text: string; className?: string; /** HTML level of the text's top heading. */ headingLevel?: number }) {
  const blocks = React.useMemo(() => normalizeHeadings(parseMarkdown(text), headingLevel), [text, headingLevel]);
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {blocks.map((b: Block, i) => {
        if (b.type === "heading") {
          const H = `h${b.level}` as "h2";
          return (
            <H key={i} className={cn(HEADING[b.level], "text-on-surface")}>
              <InlineNodes nodes={b.children} />
            </H>
          );
        }
        if (b.type === "list") {
          const L = b.ordered ? "ol" : "ul";
          return (
            <L key={i} className={cn("flex flex-col gap-1 pl-5", b.ordered ? "list-decimal" : "list-disc")}>
              {b.items.map((item, j) => (
                <li key={j}>
                  <InlineNodes nodes={item} />
                </li>
              ))}
            </L>
          );
        }
        if (b.type === "code") {
          return (
            <pre key={i} className="overflow-x-auto rounded-md bg-surface-2 p-3 font-mono text-code text-on-surface">
              <code>{b.text}</code>
            </pre>
          );
        }
        return (
          <p key={i}>
            <InlineNodes nodes={b.children} />
          </p>
        );
      })}
    </div>
  );
}


/** The Kit style a Text asks for: `style` wins, then the basic `variant`; heading styles carry a level. */
function textStyleOf(ctx: NodeProps["ctx"], node: NodeProps["node"]): { style: TextStyle; level?: number } {
  const basic = typeof node.variant === "string" ? BASIC_TEXT_VARIANT[node.variant] : undefined;
  const style = typeof node.style === "string" && node.style in TEXT_STYLE_CLASS ? (node.style as TextStyle) : (basic?.style ?? "body-md");
  const asked = node.level === undefined ? undefined : ctx.number(node.level);
  const level = asked && asked >= 1 && asked <= 6 ? Math.round(asked) : node.style === undefined ? (basic?.level ?? HEADING_LEVEL[style]) : HEADING_LEVEL[style];
  return { style, level };
}

function TextNode({ node, ctx }: NodeProps) {
  const text = ctx.string(node.text);
  const { style, level } = textStyleOf(ctx, node);
  const tone = useToneClass(node.tone, style === "caption" || style === "footnote" ? "subtle" : "default");
  const a11y = useA11y(ctx, node);
  const className = cn(TEXT_STYLE_CLASS[style], node.tone !== undefined || style === "caption" || style === "footnote" ? tone : undefined, pick(TEXT_ALIGN_CLASS, node.align));
  const blocks = level ? parseMarkdown(text) : undefined;
  // A heading is one line of inline text: draw it as a real heading element of the right level.
  if (level && blocks?.length === 1 && blocks[0].type === "paragraph") {
    const H = `h${level}` as "h2";
    return (
      <H style={flexStyle(node)} className={className} {...a11y.props}>
        <InlineNodes nodes={blocks[0].children} />
        {a11y.extra}
      </H>
    );
  }
  return (
    // Body text inherits its colour, so a Text inside a Button takes the button's text role.
    <div style={flexStyle(node)} className={className} role={level ? "heading" : undefined} aria-level={level} {...a11y.props}>
      <Markdown text={text} />
      {a11y.extra}
    </div>
  );
}

const IMAGE_SIZE = {
  icon: "size-6",
  avatar: "size-10 rounded-full",
  smallFeature: "size-20 rounded-md",
  mediumFeature: "w-full max-w-xs rounded-md",
  largeFeature: "w-full rounded-md",
  header: "h-40 w-full",
} as const;
/** "16:9" → 16 / 9 for Image ratio. */
const ratioOf = (v: unknown) => {
  const m = typeof v === "string" ? /^(\d+):(\d+)$/.exec(v) : null;
  return m ? Number(m[1]) / Number(m[2]) : undefined;
};
const FIT = { contain: "object-contain", cover: "object-cover", fill: "object-fill", none: "object-none", scaleDown: "object-scale-down" } as const;

function ImageNode({ node, ctx }: NodeProps) {
  const url = safeMediaUrl(ctx.string(node.url));
  if (!url) return null;
  const variant = (node.variant as keyof typeof IMAGE_SIZE) ?? "mediumFeature";
  const fit = (node.fit as keyof typeof FIT) ?? "fill";
  const ratio = ratioOf(node.ratio);
  if (ratio) {
    return (
      <AspectRatio ratio={ratio} style={flexStyle(node)} className="w-full overflow-hidden rounded-md">
        <img src={url} alt={node.description === undefined ? "" : ctx.string(node.description)} className={cn("size-full", FIT[fit] ?? FIT.cover)} />
      </AspectRatio>
    );
  }
  return <img src={url} alt={node.description === undefined ? "" : ctx.string(node.description)} style={flexStyle(node)} className={cn(IMAGE_SIZE[variant] ?? IMAGE_SIZE.mediumFeature, FIT[fit])} />;
}

function IconNode({ node, ctx }: NodeProps) {
  const name = node.name;
  const tone = useToneClass(node.tone);
  if (name && typeof name === "object" && "svgPath" in (name as object)) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={cn(pick(ICON_SIZE_CLASS, node.size, "md"), "fill-current", tone)}>
        <path d={ctx.string((name as { svgPath: unknown }).svgPath)} />
      </svg>
    );
  }
  const key = ctx.string(name) as keyof typeof ICON_NAMES;
  const Comp = (Lucide as unknown as Record<string, React.ComponentType<{ className?: string; role?: string; "aria-label"?: string; "aria-hidden"?: boolean }>>)[ICON_NAMES[key] ?? "CircleHelp"];
  const a11y = label(ctx, node);
  return <Comp className={cn(pick(ICON_SIZE_CLASS, node.size, "md"), tone)} role={a11y ? "img" : undefined} aria-label={a11y} aria-hidden={a11y ? undefined : true} />;
}

function VideoNode({ node, ctx }: NodeProps) {
  const url = safeMediaUrl(ctx.string(node.url));
  if (!url) return null;
  const poster = node.posterUrl === undefined ? undefined : safeMediaUrl(ctx.string(node.posterUrl));
  return <video src={url} poster={poster} controls className="w-full rounded-md bg-surface-3" aria-label={label(ctx, node)} />;
}

function AudioNode({ node, ctx }: NodeProps) {
  const url = safeMediaUrl(ctx.string(node.url));
  if (!url) return null;
  return <audio src={url} controls className="w-full" aria-label={node.description === undefined ? label(ctx, node) : ctx.string(node.description)} />;
}

function Flex({ node, ctx, direction }: NodeProps & { direction: "row" | "column" }) {
  const surface = useChildSurface(node.surface);
  const a11y = useA11y(ctx, node);
  const named = node["@accessibility"]?.label !== undefined;
  return (
    <SurfaceContext.Provider value={surface}>
      <div
        style={{
          ...flexStyle(node),
          display: "flex",
          flexDirection: direction,
          justifyContent: JUSTIFY[(node.justify as keyof typeof JUSTIFY) ?? "start"],
          alignItems: ALIGN[(node.align as keyof typeof ALIGN) ?? "stretch"],
        }}
        className={cn(layoutClasses(node), direction === "row" && node.wrap !== false && "flex-wrap", "min-w-0")}
        role={named ? "group" : undefined}
        {...a11y.props}
      >
        {ctx.children(node.children)}
        {a11y.extra}
      </div>
    </SurfaceContext.Provider>
  );
}

function ListNode({ node, ctx }: NodeProps) {
  const horizontal = node.direction === "horizontal";
  const items = ctx.children(node.children);
  return (
    <ul
      style={{ ...flexStyle(node), alignItems: ALIGN[(node.align as keyof typeof ALIGN) ?? "stretch"] }}
      className={cn("flex", layoutClasses({ gap: node.gap }), horizontal ? "flex-row overflow-x-auto" : "flex-col")}
      aria-label={label(ctx, node)}
    >
      {items.map((item, i) => (
        <li key={i} className="flex flex-col">
          {item}
        </li>
      ))}
    </ul>
  );
}

function CardNode({ node, ctx }: NodeProps) {
  const title = node.title === undefined ? undefined : ctx.string(node.title);
  const description = node.description === undefined ? undefined : ctx.string(node.description);
  const a11y = useA11y(ctx, node);
  return (
    <SurfaceContext.Provider value="surface-1">
      <Card style={flexStyle(node)} {...a11y.props} role={title ? "region" : undefined} aria-label={a11y.props["aria-label"] ?? title}>
        {title || description ? (
          <CardHeader>
            {title ? (
              <CardTitle>{title}</CardTitle>
            ) : null}
            {description ? <CardDescription>{description}</CardDescription> : null}
          </CardHeader>
        ) : null}
        <CardContent className={node.padding === undefined ? undefined : pick(PADDING_CLASS, node.padding)}>{ctx.child(node.child)}</CardContent>
        {typeof node.footer === "string" ? (
          <CardFooter>
            <div className="min-w-0 flex-1">{ctx.child(node.footer)}</div>
          </CardFooter>
        ) : null}
        {a11y.extra}
      </Card>
    </SurfaceContext.Provider>
  );
}

function TabsNode({ node, ctx }: NodeProps) {
  const tabs = (node.tabs as { title: unknown; child: string }[]) ?? [];
  return (
    <Tabs defaultValue="0" style={flexStyle(node)}>
      <TabsList>
        {tabs.map((t, i) => (
          <TabsTrigger key={i} value={String(i)}>
            {ctx.string(t.title)}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((t, i) => (
        <TabsContent key={i} value={String(i)} className="pt-2">
          {ctx.child(t.child)}
        </TabsContent>
      ))}
    </Tabs>
  );
}

/** The trigger is any component (usually a Button); a click inside it opens the content. */
function ModalNode({ node, ctx }: NodeProps) {
  const [open, setOpen] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="inline-flex" onClickCapture={() => setOpen(true)}>
        {ctx.child(node.trigger)}
      </div>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>{label(ctx, node) ?? "Details"}</DialogTitle>
        </DialogHeader>
        <SurfaceContext.Provider value="popover">{ctx.child(node.content)}</SurfaceContext.Provider>
      </DialogContent>
    </Dialog>
  );
}

function DividerNode({ node }: NodeProps) {
  return <Separator orientation={node.axis === "vertical" ? "vertical" : "horizontal"} />;
}

function ButtonNode({ node, ctx }: NodeProps) {
  const failed = ctx.failedChecks(node);
  const id = React.useId();
  const Lead = typeof node.icon === "string" ? lucideIcon(ctx.string(node.icon)) : undefined;
  const child = typeof node.child === "string" ? ctx.processor.getSurface(ctx.surfaceId)?.components.get(node.child) : undefined;
  const iconOnly = child?.component === "Icon" && !Lead;
  const look = kitButton(node.variant, node.size, iconOnly);
  return (
    <>
      <Button
        style={flexStyle(node)}
        variant={look.variant}
        size={look.size}
        disabled={failed.length > 0}
        aria-label={label(ctx, node)}
        aria-describedby={failed.length > 0 ? id : undefined}
        onClick={() => ctx.run(node.action as Action, node.id)}
      >
        {Lead ? <Lead aria-hidden /> : null}
        {ctx.child(node.child)}
      </Button>
      {/* Why the button is disabled, for screen readers (a title tooltip is not read reliably). */}
      {failed.length > 0 ? (
        <span id={id} className="sr-only">
          {failed[0]}
        </span>
      ) : null}
    </>
  );
}

/** Errors show after the user has touched the field, as forms usually do. */
function useTouched() {
  const [touched, setTouched] = React.useState(false);
  return [touched, () => setTouched(true)] as const;
}

function TextFieldNode({ node, ctx }: NodeProps) {
  const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
  const [touched, touch] = useTouched();
  const error = touched ? ctx.failedChecks(node)[0] : undefined;
  const variant = node.variant as string | undefined;
  const email = checkFunctions(node).has("email");
  const prefix = node.prefix === undefined ? undefined : ctx.string(node.prefix);
  const suffix = node.suffix === undefined ? undefined : ctx.string(node.suffix);
  const common = {
    value,
    placeholder: node.placeholder === undefined ? undefined : ctx.string(node.placeholder),
    onBlur: touch,
  };
  return (
    <Field label={ctx.string(node.label)} description={node.description === undefined ? undefined : ctx.string(node.description)} error={error} style={flexStyle(node)}>
      {variant === "longText" ? (
        <Textarea {...common} onChange={(e) => setValue(e.target.value)} />
      ) : prefix || suffix ? (
        // Prefix and suffix join the name, so "₺" and "KDV dahil" are read as well as seen.
        <InputGroup>
          {prefix ? <InputGroupText>{prefix}</InputGroupText> : null}
          <InputGroupInput
            {...common}
            aria-label={`${ctx.string(node.label)} (${[prefix, suffix].filter(Boolean).join(", ")})`}
            type={variant === "obscured" ? "password" : "text"}
            inputMode={variant === "number" ? "decimal" : undefined}
            onChange={(e) => setValue(e.target.value)}
          />
          {suffix ? <InputGroupText>{suffix}</InputGroupText> : null}
        </InputGroup>
      ) : (
        <Input
          {...common}
          type={variant === "obscured" ? "password" : variant === "number" ? "number" : email ? "email" : "text"}
          inputMode={variant === "number" ? "decimal" : email ? "email" : undefined}
          autoComplete={email ? "email" : undefined}
          onChange={(e) => setValue(e.target.value)}
        />
      )}
    </Field>
  );
}

function CheckBoxNode({ node, ctx }: NodeProps) {
  const [checked, setChecked] = useInputValue(ctx, node.value, ctx.boolean);
  const id = React.useId();
  const error = ctx.failedChecks(node)[0];
  return (
    <div className="flex flex-col gap-1" style={flexStyle(node)}>
      <div className="flex items-center gap-2">
        <Checkbox id={id} checked={checked} onCheckedChange={(c) => setChecked(c === true)} aria-invalid={error ? true : undefined} />
        <Label htmlFor={id}>{ctx.string(node.label)}</Label>
      </div>
      {error ? <p className="text-caption text-on-surface-negative">{error}</p> : null}
    </div>
  );
}

function ChoicePickerNode({ node, ctx }: NodeProps) {
  const [selected, setSelected] = useInputValue(ctx, node.value, ctx.strings);
  const [filter, setFilter] = React.useState("");
  const multiple = node.variant === "multipleSelection";
  const chips = node.displayStyle === "chips";
  const options = ((node.options as { label: unknown; value: string }[]) ?? [])
    .map((o) => ({ value: o.value, label: ctx.string(o.label) }))
    .filter((o) => !filter || o.label.toLocaleLowerCase().includes(filter.toLocaleLowerCase()));
  const title = node.label === undefined ? undefined : ctx.string(node.label);
  const groupId = React.useId();
  return (
    <div role="group" aria-labelledby={title ? groupId : undefined} className="flex flex-col gap-2" style={flexStyle(node)}>
      {title ? (
        <span id={groupId} className="text-label font-medium text-on-surface">
          {title}
        </span>
      ) : null}
      {node.filterable ? <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter…" aria-label={title ? `${title}: filter` : "Filter"} /> : null}
      {chips ? (
        multiple ? (
          <ToggleGroup type="multiple" variant="outline" value={selected} onValueChange={setSelected} className="flex-wrap">
            {options.map((o) => (
              <ToggleGroupItem key={o.value} value={o.value}>
                {o.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : (
          <ToggleGroup type="single" variant="outline" value={selected[0] ?? ""} onValueChange={(v) => setSelected(v ? [v] : [])} className="flex-wrap">
            {options.map((o) => (
              <ToggleGroupItem key={o.value} value={o.value}>
                {o.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )
      ) : multiple ? (
        options.map((o) => (
          <label key={o.value} className="flex items-center gap-2 text-body-md text-on-surface">
            <Checkbox checked={selected.includes(o.value)} onCheckedChange={(c) => setSelected(c === true ? [...selected, o.value] : selected.filter((v) => v !== o.value))} />
            {o.label}
          </label>
        ))
      ) : (
        <RadioGroup value={selected[0] ?? ""} onValueChange={(v) => setSelected([v])}>
          {options.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-body-md text-on-surface">
              <RadioGroupItem value={o.value} />
              {o.label}
            </label>
          ))}
        </RadioGroup>
      )}
    </div>
  );
}

function SliderNode({ node, ctx }: NodeProps) {
  const min = Number(node.min ?? 0);
  const max = Number(node.max ?? 100);
  const [value, setValue] = useInputValue(ctx, node.value, (v) => ctx.number(v) ?? min);
  const title = node.label === undefined ? undefined : ctx.string(node.label);
  return (
    <div className="flex flex-col gap-2" style={flexStyle(node)}>
      {title ? (
        <div className="flex justify-between text-label text-on-surface">
          <span>{title}</span>
          <span className="text-on-surface-subtle tabular-nums">{value}</span>
        </div>
      ) : null}
      <Slider min={min} max={max} step={stepOf(min, max, node.steps as number | undefined)} value={[value]} onValueChange={(v) => setValue(v[0])} aria-label={title ?? label(ctx, node)} />
    </div>
  );
}

function DateTimeNode({ node, ctx }: NodeProps) {
  const [value, setValue] = useInputValue(ctx, node.value, ctx.string);
  const enableDate = node.enableDate === true || node.enableTime !== true;
  const enableTime = node.enableTime === true;
  const title = node.label === undefined ? undefined : ctx.string(node.label);
  const [datePart, timePart = ""] = value.includes("T") ? value.split("T") : enableDate ? [value, ""] : ["", value];
  const date = datePart ? new Date(`${datePart}T00:00:00`) : undefined;
  const pad = (n: number) => String(n).padStart(2, "0");
  const write = (d: string, t: string) => setValue(enableDate && enableTime ? `${d}T${t || "00:00"}` : enableDate ? d : t);
  const dateId = React.useId();
  return (
    <div className="flex flex-col gap-1.5" style={flexStyle(node)}>
      {title ? <Label htmlFor={dateId}>{title}</Label> : null}
      <div className="flex gap-2">
        {enableDate ? (
          <DatePicker
            id={dateId}
            locale={ctx.processor.options.locale}
            className="min-w-0 flex-1"
            value={date}
            onValueChange={(d) => write(d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "", timePart.slice(0, 5))}
          />
        ) : null}
        {enableTime ? <Input type="time" aria-label={title ? `${title}: time` : "Time"} value={timePart.slice(0, 5)} onChange={(e) => write(datePart, e.target.value)} className="w-32 shrink-0" /> : null}
      </div>
    </div>
  );
}

export const webCatalog: Catalog = {
  ...webKitNodes,
  ...webSharedNodes,
  Text: TextNode,
  Image: ImageNode,
  Icon: IconNode,
  Video: VideoNode,
  AudioPlayer: AudioNode,
  Row: (p) => <Flex {...p} direction="row" />,
  Column: (p) => <Flex {...p} direction="column" />,
  List: ListNode,
  Card: CardNode,
  Tabs: TabsNode,
  Modal: ModalNode,
  Divider: DividerNode,
  Button: ButtonNode,
  TextField: TextFieldNode,
  CheckBox: CheckBoxNode,
  ChoicePicker: ChoicePickerNode,
  Slider: SliderNode,
  DateTimeInput: DateTimeNode,
};

function Placeholder({ reason, type }: { id: string; reason: "missing" | "unknown" | "cycle"; type?: string }) {
  if (reason === "missing") return <Skeleton className="h-control-md w-full" aria-hidden />;
  return (
    <span role="note" className="text-caption text-on-surface-subtlest">
      {reason === "unknown" ? `Unsupported component: ${type}` : "Component loop"}
    </span>
  );
}

export interface A2uiSurfaceProps extends SurfaceProps {
  /** Extra or replacement components (a custom catalog on top of the basic one). */
  catalog?: Catalog;
  className?: string;
}

/** Draws one A2UI surface. Feed agent messages to the processor; actions come out through its onMessage. */
export function A2uiSurface({ processor, surfaceId, catalog, className }: A2uiSurfaceProps) {
  const app = useA2uiRenderers();
  const merged = React.useMemo(() => ({ ...webCatalog, ...app, ...catalog }), [app, catalog]);
  const tree = useSurfaceTree({ processor, surfaceId, catalog: merged, Placeholder });
  if (!tree) return null;
  return (
    <div data-slot="a2ui-surface" data-surface-id={surfaceId} className={cn("flex flex-col gap-2 text-on-surface", className)}>
      {tree}
    </div>
  );
}
