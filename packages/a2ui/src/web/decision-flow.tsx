"use client";

// The decision flow on web: the decision tree from what the user touches down to what changes on screen, beside it
// either the decision right now (every value with its reason) or the steps people and the agent took. Picking a node
// lights its path (where it comes from, what it affects); picking a step lights the path that step took.
import { Badge, Button, cn, Collapsible, CollapsibleContent, CollapsibleTrigger, Input, Text, ToggleGroup, ToggleGroupItem } from "@kit/ui";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  DatabaseIcon,
  EyeIcon,
  EyeOffIcon,
  ListIcon,
  MousePointerClickIcon,
  SlidersHorizontalIcon,
  SquareCheckIcon,
  TableIcon,
  TextCursorInputIcon,
  ToggleRightIcon,
  TypeIcon,
  WorkflowIcon,
  XIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import * as React from "react";
import type { ExplainedTable } from "@kit/decisions";
import type { ComponentState } from "../core/decision-links.ts";
import type { MessageProcessor } from "../core/processor.ts";
import {
  counterfactuals,
  counterfactualWords,
  flowWords,
  neighbours,
  onlyPath,
  pathThrough,
  rangeWords,
  suggestionsFor,
  testWords,
  whatIf,
  rowColumns,
  showValue,
  summaryOf,
  useDecisionFlow,
  type FlowEdge,
  type FlowLink,
  type FlowModel,
  type FlowNode,
  type FlowStep,
  type FlowWords,
  type WhatIfEvaluate,
  type WhatIfResult,
} from "../react/decision-flow.ts";
import { ACTOR_TONE, clock, decisionWords } from "../react/decisions-model.ts";

export type DecisionFlowMode = "now" | "steps";
/** "full": cards show table rows, expressions and rule actions; "compact": name and value only. */
export type DecisionFlowDensity = "full" | "compact";

export interface DecisionFlowProps {
  processor: MessageProcessor;
  surfaceId: string;
  locale?: string;
  /** "now": the whole decision with today's values; "steps": what people and the agent did. Default "now". */
  mode?: DecisionFlowMode;
  defaultMode?: DecisionFlowMode;
  onModeChange?: (mode: DecisionFlowMode) => void;
  /** Card detail in the tree. Default "full" on web, "compact" on native. */
  defaultDensity?: DecisionFlowDensity;
  className?: string;
}

const FOCUS = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus";
const CARD = 168;
const GAP = 24;

const COMPONENT_ICON: Record<string, LucideIcon> = {
  Slider: SlidersHorizontalIcon,
  Select: ChevronsUpDownIcon,
  ChoicePicker: ChevronsUpDownIcon,
  TextField: TextCursorInputIcon,
  DateTimeInput: TextCursorInputIcon,
  Button: MousePointerClickIcon,
  Switch: ToggleRightIcon,
  CheckBox: SquareCheckIcon,
  Show: EyeIcon,
  KeyValue: ListIcon,
  Text: TypeIcon,
};
const KIND_ICON: Record<FlowNode["kind"], LucideIcon> = { component: TypeIcon, input: DatabaseIcon, decision: TableIcon, rule: ZapIcon, machine: WorkflowIcon, function: ZapIcon };
const TONE_TEXT = { negative: "text-on-surface-negative", positive: "text-on-surface-positive", warning: "text-on-surface-warning" } as const;
const iconOf = (n: FlowNode) => (n.component ? (COMPONENT_ICON[n.component.type] ?? TypeIcon) : KIND_ICON[n.kind]);

interface Lit {
  nodes: Set<string>;
  edges: Set<string>;
  notes: Map<string, FlowLink>;
  /** Shown on lit cards: "● now" for a step's path, nothing for a picked node's path. */
  marker?: string;
}
const NONE: Lit = { nodes: new Set(), edges: new Set(), notes: new Map() };

/** The decision engine of a surface as one picture. */
export function DecisionFlow({ processor, surfaceId, locale, mode: controlled, defaultMode = "now", onModeChange, defaultDensity = "full", className }: DecisionFlowProps) {
  const loc = locale ?? processor.options.locale;
  const w = flowWords(loc);
  const { flow, engine } = useDecisionFlow(processor, surfaceId, loc);
  const [density, setDensity] = React.useState<DecisionFlowDensity>(defaultDensity);
  // A value being tried ("what if the coupon were HOSGELDIN?"): nothing on screen changes.
  const [trial, setTrial] = React.useState<{ input: string; value: unknown }>();
  const [pathOnly, setPathOnly] = React.useState(false);
  const evaluate = React.useMemo<WhatIfEvaluate | undefined>(() => (engine ? (names, inputs) => engine.evaluate(names, { inputs }) : undefined), [engine]);
  const [own, setOwn] = React.useState<DecisionFlowMode>(defaultMode);
  const mode = controlled ?? own;
  const setMode = (m: DecisionFlowMode) => {
    setOwn(m);
    onModeChange?.(m);
  };
  // "latest" follows new steps; picking an older one holds it until the newest is picked again.
  const [picked, setPicked] = React.useState<number | "latest">("latest");
  const [focus, setFocusNow] = React.useState<string>();
  // Where the node was picked: its details open there when the view is too narrow for a side panel.
  const [from, setFrom] = React.useState<"tree" | "list">("tree");
  // The card under the pointer or the keyboard: its path is shown until something is picked.
  const [preview, setPreview] = React.useState<string>();
  const [root, setRoot] = React.useState<HTMLElement | null>(null);
  const wide = useWide(root);
  const setFocus = (id?: string) => {
    setFocusNow(id);
    setTrial(undefined);
    setPreview(undefined);
    if (!id) setPathOnly(false);
  };
  const toggle = (id: string) => setFocus(id === focus ? undefined : id);
  const pick = (place: "tree" | "list") => (id: string) => {
    setFrom(place);
    toggle(id);
  };
  // Closing the details puts the keyboard back on the card they were about.
  const close = () => {
    const id = focus;
    setFocus(undefined);
    if (id) requestAnimationFrame(() => cardIn(root, id)?.focus());
  };
  const steps = flow?.steps ?? [];
  const step = picked === "latest" ? steps.at(-1) : (steps.find((s) => s.id === picked) ?? steps.at(-1));
  const tried = React.useMemo(() => (flow && evaluate && trial ? whatIf(flow, evaluate, trial.input, trial.value, w, loc) : undefined), [flow, evaluate, trial, w, loc]);
  const lit = React.useMemo<Lit>(() => {
    if (!flow) return NONE;
    if (tried) return trialLit(flow, tried, w, loc);
    if (mode === "steps" && step) return { nodes: new Set(step.nodes), edges: new Set(step.edges), notes: new Map(step.chain.map((c) => [c.node, c])), marker: w.now };
    if (focus && flow.nodes.has(focus)) return { ...pathThrough(flow, focus), notes: new Map() };
    if (mode === "now" && preview && flow.nodes.has(preview)) return { ...pathThrough(flow, preview), notes: new Map() };
    return NONE;
  }, [flow, tried, mode, step, focus, preview, w, loc]);
  const shown = React.useMemo(() => (flow && pathOnly && focus && flow.nodes.has(focus) ? onlyPath(flow, pathThrough(flow, focus).nodes) : flow), [flow, pathOnly, focus]);
  if (!flow || !shown) return <Text variant="caption">{w.emptyGraph}</Text>;
  const index = step ? steps.indexOf(step) : -1;
  const go = (i: number) => setPicked(i >= steps.length - 1 ? "latest" : steps[Math.max(0, i)].id);
  const detail =
    focus && flow.nodes.has(focus) ? (
      <NodeDetail
        node={flow.nodes.get(focus)!}
        flow={flow}
        link={mode === "steps" ? step?.chain.find((c) => c.node === focus) : undefined}
        words={w}
        locale={loc}
        evaluate={evaluate}
        tried={tried}
        pathOnly={pathOnly}
        onPathOnly={setPathOnly}
        onTry={(input, value) => setTrial(value === undefined ? undefined : { input, value })}
        onFocus={setFocus}
        onClose={close}
      />
    ) : null;
  // A side panel that stays in view on a wide screen (an inspector); on a narrow one, under what was picked.
  const inList = mode === "now" && from === "list" && summaryOf(flow).some((n) => n.id === focus);

  return (
    <section
      ref={setRoot}
      aria-label={w.title}
      className={cn("flex min-w-0 flex-col gap-4 rounded-lg border border-line bg-surface-1 p-4", className)}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !focus) return;
        e.preventDefault();
        close();
      }}
    >
      <header className="flex flex-wrap items-center gap-3">
        <h2 className="text-heading-sm text-on-surface">{w.title}</h2>
        <ToggleGroup type="single" variant="outline" size="sm" aria-label={w.modeLabel} value={mode} onValueChange={(v) => v && setMode(v as DecisionFlowMode)}>
          <ToggleGroupItem value="now">{w.modes.now}</ToggleGroupItem>
          <ToggleGroupItem value="steps">
            {w.modes.steps} <span className="text-on-surface-subtle tabular-nums">{steps.length}</span>
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="single" variant="outline" size="sm" aria-label={w.densityLabel} value={density} onValueChange={(v) => v && setDensity(v as DecisionFlowDensity)}>
          <ToggleGroupItem value="compact">{w.density.compact}</ToggleGroupItem>
          <ToggleGroupItem value="full">{w.density.full}</ToggleGroupItem>
        </ToggleGroup>
        <Badge appearance="outline" className="ml-auto">
          {decisionWords(loc).revision(flow.revision)}
        </Badge>
      </header>
      {mode === "steps" ? (
        step ? (
          <StepStory step={step} flow={flow} words={w} locale={loc} index={index} total={steps.length} onGo={go} onFocus={toggle} />
        ) : (
          <Text variant="caption">{w.noSteps}</Text>
        )
      ) : null}
      <div className={cn("flex min-w-0 items-start gap-6", wide ? "flex-row" : "flex-col")}>
        <FlowCanvas
          flow={shown}
          lit={lit}
          words={w}
          locale={loc}
          focus={focus}
          compact={density === "compact"}
          detail={!wide && !inList ? detail : null}
          onFocus={pick("tree")}
          onPreview={setPreview}
        />
        <aside className={cn("flex min-w-0 shrink-0 flex-col gap-4", wide ? "sticky top-0 -m-1 max-h-dvh w-80 overflow-y-auto p-1" : "w-full")}>
          {wide ? detail : null}
          {mode === "now" ? (
            <Summary flow={flow} words={w} locale={loc} focus={focus} detail={!wide && inList ? detail : null} onFocus={pick("list")} />
          ) : (
            <StepList steps={steps} current={step} words={w} locale={loc} onPick={(s) => setPicked(s.id === steps.at(-1)?.id ? "latest" : s.id)} />
          )}
        </aside>
      </div>
    </section>
  );
}

/** Room for the tree and a side panel: measured on the view itself, so it works in any container. */
function useWide(el: HTMLElement | null, min = 1024): boolean {
  const [wide, setWide] = React.useState(true);
  React.useLayoutEffect(() => {
    if (!el || typeof ResizeObserver === "undefined") return;
    const check = () => setWide(el.getBoundingClientRect().width >= min);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el, min]);
  return wide;
}

const cardIn = (root: Element | null, id: string) =>
  // kit-allow: a CSS selector for a card, not a class
  root?.querySelector<HTMLElement>(`[data-flow-node="${CSS.escape(id)}"]`) ?? undefined;

/* ── The decision right now ── */

function Summary({ flow, words: w, locale, focus, detail, onFocus }: { flow: FlowModel; words: FlowWords; locale?: string; focus?: string; detail?: React.ReactNode; onFocus: (id: string) => void }) {
  const items = summaryOf(flow);
  const groups = (["inputs", "decisions", "screen"] as const).map((k) => ({ kind: k, title: w.rows[k], nodes: items.filter((n) => n.row === k) })).filter((g) => g.nodes.length);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h3 className="text-label text-on-surface">{w.summary}</h3>
        <p className="text-caption text-on-surface-subtle">{w.summaryHint}</p>
      </div>
      {groups.map((g) => (
        <div key={g.kind} className="flex flex-col gap-1">
          <span className="text-caption text-on-surface-subtle">{g.title}</span>
          <ul aria-label={g.title} className="flex flex-col gap-1">
            {g.nodes.map((n) => (
              <li key={n.id} className="flex flex-col gap-1">
                <button
                  type="button"
                  aria-pressed={focus === n.id}
                  onClick={() => onFocus(n.id)}
                  className={cn("flex w-full flex-col gap-0.5 rounded-md border px-2.5 py-2 text-left", focus === n.id ? "border-line-brand bg-brand-subtle" : "border-transparent hover:bg-overlay-hover", FOCUS)}
                >
                  <span className="flex items-baseline gap-2">
                    <span className="min-w-0 flex-1 text-body-md text-on-surface">{n.title}</span>
                    {n.component ? null : <span className="shrink-0 text-label text-on-surface tabular-nums">{showValue(n.value, locale, 28)}</span>}
                  </span>
                  {n.component ? <ComponentPreview state={n.component.state} words={w} locale={locale} /> : null}
                  {n.reason ? <span className="text-caption text-on-surface-subtle break-words">{n.reason}</span> : null}
                  {n.whyNot?.map((x) => (
                    <span key={x.rule} className="text-caption text-on-surface-subtle break-words">
                      <span aria-hidden>✗ </span>
                      <span className="font-medium">{x.rule}</span>: {x.because}
                    </span>
                  ))}
                </button>
                {focus === n.id ? detail : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ── The chosen step as a sentence and a path ── */

function StepStory({ step, flow, words: w, locale, index, total, onGo, onFocus }: { step: FlowStep; flow: FlowModel; words: FlowWords; locale?: string; index: number; total: number; onGo: (i: number) => void; onFocus: (id: string) => void }) {
  return (
    <div aria-live="polite" className="flex flex-col gap-3 rounded-md border border-line bg-surface-2 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={ACTOR_TONE[step.actor]}>{w.actor[step.actor]}</Badge>
        <span className={cn("min-w-0 flex-1 text-label text-on-surface", step.tone && TONE_TEXT[step.tone])}>{step.title}</span>
        <span className="text-caption text-on-surface-subtle tabular-nums">{clock(step.at, locale)}</span>
        <div className="flex items-center gap-1">
          <Button size="icon-sm" variant="ghost" aria-label={w.previous} disabled={index <= 0} onClick={() => onGo(index - 1)}>
            <ChevronLeftIcon />
          </Button>
          <span className="text-caption text-on-surface-subtle tabular-nums">
            {index + 1}/{total}
          </span>
          <Button size="icon-sm" variant="ghost" aria-label={w.next} disabled={index >= total - 1} onClick={() => onGo(index + 1)}>
            <ChevronRightIcon />
          </Button>
        </div>
      </div>
      {step.chain.length ? (
        <ol aria-label={w.path} className="flex flex-wrap items-center gap-1.5">
          {step.chain.map((c, i) => (
            <li key={c.node} className="flex items-center gap-1.5">
              {i > 0 ? (
                <span aria-hidden className="text-on-surface-subtlest">
                  →
                </span>
              ) : null}
              <ChainChip link={c} node={flow.nodes.get(c.node)!} onFocus={onFocus} />
            </li>
          ))}
        </ol>
      ) : null}
      {step.problems.length ? (
        <ul className="flex flex-col gap-1">
          {step.problems.map((p) => (
            <li key={p} className="text-body-md text-on-surface-negative">
              {p}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function ChainChip({ link, node, onFocus }: { link: FlowLink; node: FlowNode; onFocus: (id: string) => void }) {
  const Icon = iconOf(node);
  return (
    <button
      type="button"
      onClick={() => onFocus(node.id)}
      className={cn("inline-flex max-w-80 items-center gap-1.5 rounded-sm border border-line bg-surface-1 px-2 py-1 text-caption text-on-surface hover:bg-overlay-hover", FOCUS)}
    >
      <Icon aria-hidden className="size-icon-sm shrink-0 text-on-surface-subtle" />
      <span className="max-w-40 shrink-0 truncate font-medium">{node.title}</span>
      {link.note ? <span className={cn("truncate text-on-surface-subtle", link.tone && TONE_TEXT[link.tone])}>{link.note}</span> : null}
    </button>
  );
}

/* ── The tree ── */

interface Line {
  id: string;
  d: string;
  lit: boolean;
  dashed: boolean;
}
type Box = { x: number; y: number; w: number; h: number };

interface CanvasProps {
  flow: FlowModel;
  lit: Lit;
  words: FlowWords;
  locale?: string;
  focus?: string;
  compact: boolean;
  /** The details of the picked card, shown under its row when there is no side panel. */
  detail?: React.ReactNode;
  onFocus: (id: string) => void;
  onPreview: (id?: string) => void;
}

function FlowCanvas({ flow, lit, words: w, locale, focus, compact, detail, onFocus, onPreview }: CanvasProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const keyId = React.useId();
  // One tab stop for the whole tree; the arrows move between cards (a composite widget, as in WAI-ARIA).
  const [cursor, setCursor] = React.useState<string>();
  const stop = [cursor, focus].find((id) => id && flow.nodes.has(id)) ?? flow.rows[0]?.nodes[0]?.id;
  const [lines, setLines] = React.useState<Line[]>([]);
  const [width, setWidth] = React.useState(0);
  // As many columns as cards fit, up to the widest row; each card goes in the column under its sources.
  const widest = Math.max(1, ...flow.rows.map((r) => r.nodes.length));
  const columns = Math.max(1, Math.min(widest, Math.floor((width + GAP) / (CARD + GAP)) || 1));
  const anyLit = lit.nodes.size > 0;

  // Arrows are measured from the drawn cards, so they follow any width.
  const measure = React.useCallback(() => {
    const root = box.current;
    if (!root) return;
    const origin = root.getBoundingClientRect();
    setWidth(origin.width);
    const rel = (r: DOMRect): Box => ({ x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height });
    const find = (attr: string, id: string) =>
      // kit-allow: a CSS selector for a measured element, not a class
      root.querySelector<HTMLElement>(`[${attr}="${CSS.escape(id)}"]`);
    const rowBox = flow.rows.map((r) => {
      const el = find("data-flow-row", r.id);
      return el ? rel(el.getBoundingClientRect()) : undefined;
    });
    const rowOf = new Map<string, number>();
    flow.rows.forEach((r, i) => r.nodes.forEach((n) => rowOf.set(n.id, i)));
    // Arrows that skip rows run in the gaps between columns, so they never pass behind a card.
    const colW = (origin.width - (columns - 1) * GAP) / columns;
    const gutters = [-12, ...Array.from({ length: columns - 1 }, (_, k) => (k + 1) * (colW + GAP) - GAP / 2), origin.width + 12];
    const used = new Map<number, number>();
    const gutter = (x: number) => {
      const g = gutters.reduce((best, c) => (Math.abs(c - x) < Math.abs(best - x) ? c : best), gutters[0]);
      const n = used.get(g) ?? 0;
      used.set(g, n + 1);
      return g + ((n % 5) - 2) * 4;
    };
    const cards = new Map<string, Box>();
    for (const n of flow.nodes.keys()) {
      const el = find("data-flow-node", n);
      if (el) cards.set(n, rel(el.getBoundingClientRect()));
    }
    // Would a direct arrow pass behind a card in a row it skips?
    const blocked = (from: [number, number], to: [number, number], skip: number[]) =>
      skip.some((k) =>
        flow.rows[k].nodes.some((n) => {
          const c = cards.get(n.id);
          if (!c) return false;
          const xAt = (y: number) => from[0] + ((to[0] - from[0]) * (y - from[1])) / (to[1] - from[1] || 1);
          const [x1, x2] = [xAt(c.y), xAt(c.y + c.h)].sort((p, q) => p - q);
          return x2 >= c.x - 8 && x1 <= c.x + c.w + 8;
        }),
      );
    const next: Line[] = [];
    for (const e of flow.edges) {
      const a = cards.get(e.from);
      const b = cards.get(e.to);
      if (!a || !b) continue;
      const ra = rowOf.get(e.from)!;
      const rb = rowOf.get(e.to)!;
      const up = rb < ra;
      const skipped = Array.from({ length: Math.max(0, Math.abs(rb - ra) - 1) }, (_, i) => Math.min(ra, rb) + 1 + i);
      const start: [number, number] = [a.x + a.w / 2, up ? a.y : a.y + a.h];
      const end: [number, number] = [b.x + b.w / 2, up ? b.y + b.h : b.y];
      let d: string;
      if (!skipped.length || !rowBox[ra] || !rowBox[rb] || !blocked(start, end, skipped)) d = curve(a, b);
      else {
        const sx = a.x + a.w / 2;
        const tx = b.x + b.w / 2;
        // Same column: always the gap on its right (left for the last column), so arrows never box a card in.
        const side = Math.abs(sx - tx) < 1 ? (sx + a.w / 2 + GAP / 2 < origin.width ? sx + a.w / 2 + GAP / 2 : sx - a.w / 2 - GAP / 2) : (sx + tx) / 2;
        const g = gutter(side);
        const A = rowBox[ra]!;
        const B = rowBox[rb]!;
        d = up
          ? rounded([[sx, a.y], [sx, A.y - 34], [g, A.y - 34], [g, B.y + B.h + 12], [tx, B.y + B.h + 12], [tx, b.y + b.h + 2]])
          : rounded([[sx, a.y + a.h], [sx, A.y + A.h + 14], [g, A.y + A.h + 14], [g, B.y - 4], [tx, B.y - 4], [tx, b.y - 2]]);
      }
      next.push({ id: e.id, d, lit: lit.edges.has(e.id), dashed: e.kind === "reads" && flow.nodes.get(e.to)?.kind === "rule" });
    }
    // Lit arrows last, so they are drawn on top.
    setLines(next.sort((x, y) => Number(x.lit) - Number(y.lit)));
  }, [flow, lit, columns]);

  React.useLayoutEffect(() => {
    measure();
    const root = box.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
      <TreeKey id={keyId} words={w} />
      <div
        ref={box}
        role="group"
        aria-label={w.canvas}
        aria-describedby={keyId}
        className="relative w-full min-w-0"
        onKeyDown={(e) => {
          const to = nextCard(box.current, e.target as HTMLElement, e.key);
          if (to === undefined) return;
          e.preventDefault();
          to?.focus();
        }}
        onPointerLeave={() => onPreview(undefined)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onPreview(undefined);
        }}
      >
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <defs>
            <marker id="kit-flow-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              {/* kit-allow: SVG fills have no bg-* utility; fill-line-input is the same role as border-line-input */}
              <path d="M0,0 L8,4 L0,8 z" className="fill-line-input" />
            </marker>
            <marker id="kit-flow-arrow-lit" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              {/* kit-allow: SVG fills have no bg-* utility; fill-line-brand is the same role as border-line-brand */}
              <path d="M0,0 L8,4 L0,8 z" className="fill-line-brand" />
            </marker>
          </defs>
          {lines.map((l) => (
            <path
              key={l.id}
              d={l.d}
              fill="none"
              // kit-allow: SVG strokes have no line-* utility family; stroke-line-* are the same roles as border-line-*
              className={l.lit ? "stroke-line-brand" : anyLit ? "stroke-line" : "stroke-line-input"}
              strokeWidth={l.lit ? 2 : 1}
              strokeDasharray={l.dashed ? "4 3" : undefined}
              markerEnd={`url(#${l.lit ? "kit-flow-arrow-lit" : "kit-flow-arrow"})`}
            />
          ))}
        </svg>
        <ol className="relative flex flex-col gap-8">
          {flow.rows.map((r) => {
            const at = rowColumns(
              r.nodes.map((n) => n.x ?? 0.5),
              columns,
            );
            return (
              <li key={r.id} className="flex flex-col gap-2">
                <span className="w-fit bg-surface-1 pr-2 text-caption text-on-surface-subtle">{r.title}</span>
                <ul data-flow-row={r.id} className="grid items-start gap-x-6 gap-y-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
                  {r.nodes.map((n, i) => (
                    <li key={n.id} style={at ? { gridColumnStart: at[i] + 1, gridRowStart: 1 } : undefined}>
                      <NodeCard
                        node={n}
                        lit={lit.nodes.has(n.id)}
                        marker={lit.marker}
                        link={lit.notes.get(n.id)}
                        words={w}
                        locale={locale}
                        focused={focus === n.id}
                        compact={compact}
                        tabbable={stop === n.id}
                        onFocus={onFocus}
                        onReach={(id, how) => {
                          if (how !== "pointer") setCursor(id);
                          if (how !== "focus") onPreview(id);
                        }}
                        onLeave={() => onPreview(undefined)}
                      />
                    </li>
                  ))}
                </ul>
                {detail && r.nodes.some((n) => n.id === focus) ? <div className="relative">{detail}</div> : null}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

// kit-allow: a CSS attribute selector for the cards, not a class
const CARDS = "[data-flow-node]";

/** The card an arrow key goes to, by where the cards are drawn: undefined for any other key. */
function nextCard(root: HTMLElement | null, from: HTMLElement, key: string): HTMLElement | null | undefined {
  if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(key)) return undefined;
  const here = from.closest<HTMLElement>(CARDS);
  if (!root || !here) return undefined;
  const cards = [...root.querySelectorAll<HTMLElement>(CARDS)].map((el) => ({ el, r: el.getBoundingClientRect() }));
  if (key === "Home") return cards[0]?.el ?? null;
  if (key === "End") return cards.at(-1)?.el ?? null;
  const f = here.getBoundingClientRect();
  const mid = (r: DOMRect) => r.left + r.width / 2;
  const others = cards.filter((c) => c.el !== here);
  const sameLine = (r: DOMRect) => Math.abs(r.top - f.top) < 8;
  const nearest = (list: typeof cards, by: (r: DOMRect) => number) => list.sort((a, b) => by(a.r) - by(b.r))[0]?.el ?? null;
  if (key === "ArrowRight") return nearest(others.filter((c) => sameLine(c.r) && c.r.left > f.left), (r) => r.left);
  if (key === "ArrowLeft") return nearest(others.filter((c) => sameLine(c.r) && c.r.left < f.left), (r) => -r.left);
  const below = key === "ArrowDown";
  const side = others.filter((c) => (below ? c.r.top >= f.bottom - 1 : c.r.bottom <= f.top + 1));
  if (!side.length) return null;
  const line = below ? Math.min(...side.map((c) => c.r.top)) : Math.max(...side.map((c) => c.r.top));
  return nearest(side.filter((c) => Math.abs(c.r.top - line) < 8), (r) => Math.abs(mid(r) - mid(f)));
}

/** What the lines mean, in words beside small samples, right above the tree. */
function TreeKey({ id, words: w }: { id: string; words: FlowWords }) {
  const sample = (dashed: boolean, lit: boolean) => (
    <svg aria-hidden width="24" height="8" viewBox="0 0 24 8" className="shrink-0 overflow-visible">
      <line
        x1="0"
        y1="4"
        x2="24"
        y2="4"
        // kit-allow: SVG strokes have no line-* utility family; stroke-line-* are the same roles as border-line-*
        className={lit ? "stroke-line-brand" : "stroke-line-input"}
        strokeWidth={lit ? 2 : 1}
        strokeDasharray={dashed ? "4 3" : undefined}
      />
    </svg>
  );
  return (
    <div id={id} className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-on-surface-subtle">
      <span className="font-medium text-on-surface">{w.key.title}</span>
      <span className="inline-flex items-center gap-1.5">
        {sample(false, false)}
        {w.key.flows}
      </span>
      <span className="inline-flex items-center gap-1.5">
        {sample(true, false)}
        {w.key.reads}
      </span>
      <span className="inline-flex items-center gap-1.5">
        {sample(false, true)}
        {w.key.lit}
      </span>
      <span>{w.key.keys}</span>
    </div>
  );
}

/** Between neighbouring rows and inside one: a smooth curve from card to card. */
function curve(a: Box, b: Box): string {
  const ax = a.x + a.w / 2;
  const bx = b.x + b.w / 2;
  if (b.y >= a.y + a.h - 1) {
    const y1 = a.y + a.h;
    const y2 = b.y - 2;
    const dy = Math.max(16, (y2 - y1) / 2);
    return `M${ax},${y1} C${ax},${y1 + dy} ${bx},${y2 - dy} ${bx},${y2}`;
  }
  if (b.y + b.h <= a.y + 1) {
    const y1 = a.y;
    const y2 = b.y + b.h + 2;
    const dy = Math.max(16, (y1 - y2) / 2);
    return `M${ax},${y1} C${ax},${y1 - dy} ${bx},${y2 + dy} ${bx},${y2}`;
  }
  const right = b.x > a.x;
  const x1 = right ? a.x + a.w : a.x;
  const x2 = right ? b.x - 2 : b.x + b.w + 2;
  const y1 = a.y + a.h / 2;
  const y2 = b.y + b.h / 2;
  const dx = Math.max(12, Math.abs(x2 - x1) / 2) * (right ? 1 : -1);
  return `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
}

/** Straight segments with rounded corners, like a metro map. */
function rounded(points: [number, number][], r = 8): string {
  const pts = points.filter((p, i) => i === 0 || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const d1 = Math.hypot(x1 - x0, y1 - y0);
    const d2 = Math.hypot(x2 - x1, y2 - y1);
    const k = Math.min(r, d1 / 2, d2 / 2);
    if (k < 0.5) {
      d += ` L${x1},${y1}`;
      continue;
    }
    d += ` L${x1 - ((x1 - x0) / d1) * k},${y1 - ((y1 - y0) / d1) * k} Q${x1},${y1} ${x1 + ((x2 - x1) / d2) * k},${y1 + ((y2 - y1) / d2) * k}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${last[0]},${last[1]}`;
}

interface CardProps {
  node: FlowNode;
  lit: boolean;
  marker?: string;
  link?: FlowLink;
  words: FlowWords;
  locale?: string;
  focused: boolean;
  compact: boolean;
  tabbable: boolean;
  onFocus: (id: string) => void;
  /**
   * Focus reached the card (it becomes the tree's tab stop), by the keyboard (its path is previewed too) or the
   * pointer (previewed only). Focus put back after a click previews nothing, so it never looks like a choice.
   */
  onReach: (id: string, how: "focus" | "keys" | "pointer") => void;
  onLeave: () => void;
}

function NodeCard({ node: n, lit, marker, link, words: w, locale, focused, compact, tabbable, onFocus, onReach, onLeave }: CardProps) {
  const Icon = iconOf(n);
  return (
    <button
      type="button"
      data-flow-node={n.id}
      aria-pressed={focused}
      tabIndex={tabbable ? 0 : -1}
      onClick={() => onFocus(n.id)}
      onFocus={(e) => onReach(n.id, e.currentTarget.matches(":focus-visible") ? "keys" : "focus")}
      onPointerEnter={() => onReach(n.id, "pointer")}
      onPointerLeave={onLeave}
      className={cn(
        "relative flex w-full flex-col gap-1.5 rounded-md border p-2.5 text-left",
        lit ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-1 hover:bg-overlay-hover",
        focused ? "outline-2 outline-offset-2 outline-line-focus" : null,
        FOCUS,
      )}
    >
      <span className="flex items-center gap-1.5 text-caption text-on-surface-subtle">
        <Icon aria-hidden className="size-icon-sm shrink-0" />
        <span className="truncate">{n.component ? n.component.type : w.kind[n.kind]}</span>
        {lit && marker ? <span className="ml-auto shrink-0 text-on-surface-brand">● {marker}</span> : null}
      </span>
      <span className="flex flex-col">
        <span className="text-label text-on-surface">{n.title}</span>
        {n.title !== n.label && !n.component && !compact ? <code className="text-caption text-on-surface-subtle">{n.label}</code> : null}
      </span>
      <NodeBody node={n} words={w} locale={locale} compact={compact} />
      {lit && link?.note ? <span className={cn("line-clamp-2 text-caption font-medium text-on-surface break-words", link.tone && TONE_TEXT[link.tone])}>{link.note}</span> : null}
    </button>
  );
}

function NodeBody({ node: n, words: w, locale, compact }: { node: FlowNode; words: FlowWords; locale?: string; compact: boolean }) {
  if (n.component) return <ComponentPreview state={n.component.state} words={w} locale={locale} />;
  // Short cards, as in semantic zoom: what it is and its value; the rest is one click away.
  if (compact)
    return n.kind === "input" || n.kind === "decision" || n.kind === "machine" ? (
      <span className="line-clamp-2 text-code text-on-surface break-words">{showValue(n.value, locale)}</span>
    ) : n.on?.length ? (
      <code className="truncate text-caption text-on-surface-subtle">{n.on.join(", ")}</code>
    ) : null;
  if (n.kind === "input")
    return (
      <>
        <span className="text-code text-on-surface">{showValue(n.value, locale)}</span>
        {n.reason ? <span className="text-caption text-on-surface-subtle">{n.reason}</span> : null}
      </>
    );
  if (n.kind === "decision")
    return (
      <>
        <span className="line-clamp-2 text-code text-on-surface break-words">= {showValue(n.value, locale)}</span>
        {n.table ? (
          <ol className="flex flex-col gap-0.5 border-t border-line pt-1.5">
            {n.table.rules.map((r) => {
              const hit = n.table!.hits.includes(r.index);
              return (
                <li key={r.index} className={cn("flex gap-1.5 text-caption", hit ? "font-medium text-on-surface" : "text-on-surface-subtle")}>
                  <span aria-hidden className="w-3 shrink-0">
                    {hit ? "✓" : ""}
                  </span>
                  <span className="min-w-0 break-words">{r.annotation ?? (r.when.every((c) => c.trim() === "-") ? w.otherwise : `${r.when.join(", ")} → ${r.then.join(", ")}`)}</span>
                  {hit ? <span className="sr-only">{w.chosen}</span> : null}
                </li>
              );
            })}
          </ol>
        ) : n.reason ? (
          <span className="line-clamp-3 border-t border-line pt-1.5 text-caption text-on-surface-subtle break-words">{n.reason}</span>
        ) : null}
      </>
    );
  if (n.kind === "rule")
    return (
      <>
        {n.on?.length ? (
          <span className="text-caption text-on-surface-subtle">
            {w.onEvent}: <code className="text-code">{n.on.join(", ")}</code>
          </span>
        ) : null}
        {n.does?.map((d) => (
          <code key={d} className="truncate text-caption text-on-surface">
            {d}
          </code>
        ))}
      </>
    );
  return null;
}

/** A small drawing of the component as it is now. */
function ComponentPreview({ state: s, words: w, locale }: { state: ComponentState; words: FlowWords; locale?: string }) {
  switch (s.kind) {
    case "slider":
      return (
        <span className="flex items-center gap-2">
          <span aria-hidden className="relative h-1.5 flex-1 rounded-full bg-surface-3">
            <span className="absolute inset-y-0 left-0 rounded-full bg-brand" style={{ width: `${Math.round(s.ratio * 100)}%` }} />
          </span>
          <span className="text-caption text-on-surface tabular-nums">{s.value.toLocaleString(locale)}</span>
        </span>
      );
    case "toggle":
      return (
        <span className="flex items-center gap-2">
          <span aria-hidden className={cn("flex h-4 w-7 items-center rounded-full p-0.5", s.on ? "justify-end bg-brand" : "justify-start bg-surface-3")}>
            <span className="size-3 rounded-full bg-surface-1" />
          </span>
          <span className="text-caption text-on-surface">{s.on ? w.yes : w.no}</span>
        </span>
      );
    case "field":
      return <span className="truncate rounded-sm border border-line-input bg-surface-1 px-2 py-0.5 text-caption text-on-surface">{s.text || w.empty}</span>;
    case "button":
      return <span className="w-fit rounded-sm border border-line-control px-2 py-0.5 text-caption font-medium text-on-surface">{s.text}</span>;
    case "show":
      return (
        <span className="flex items-center gap-1.5 text-caption text-on-surface">
          {s.visible ? <EyeIcon aria-hidden className="size-icon-sm" /> : <EyeOffIcon aria-hidden className="size-icon-sm" />}
          {s.visible ? w.visible : w.hidden}
        </span>
      );
    case "rows":
      return (
        <span className="flex flex-col gap-0.5">
          {s.rows.map((r) => (
            <span key={r.label} className={cn("flex justify-between gap-2 text-caption", r.decided ? "text-on-surface" : "text-on-surface-subtle")}>
              <span className="truncate">{r.label}</span>
              <span className="font-medium tabular-nums">{r.text}</span>
            </span>
          ))}
        </span>
      );
    case "text":
      return <span className="line-clamp-2 text-caption text-on-surface">{s.text}</span>;
  }
}

/* ── Steps ── */

function StepList({ steps, current, words: w, locale, onPick }: { steps: FlowStep[]; current?: FlowStep; words: FlowWords; locale?: string; onPick: (s: FlowStep) => void }) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <h3 className="text-label text-on-surface">{w.steps}</h3>
      <ol aria-label={w.stepsLabel} className="flex max-h-160 flex-col gap-1.5 overflow-y-auto">
        {[...steps].reverse().map((s) => (
          <li key={s.id}>
            <button
              type="button"
              aria-current={s === current ? "step" : undefined}
              onClick={() => onPick(s)}
              className={cn("flex w-full flex-col gap-1 rounded-md border p-2 text-left", s === current ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-1 hover:bg-overlay-hover", FOCUS)}
            >
              <span className="flex items-center gap-1.5">
                <Badge tone={ACTOR_TONE[s.actor]}>{w.actor[s.actor]}</Badge>
                <span className="ml-auto text-caption text-on-surface-subtle tabular-nums">{clock(s.at, locale)}</span>
              </span>
              <span className={cn("text-body-md text-on-surface", s.tone && TONE_TEXT[s.tone])}>{s.title}</span>
              {s.changes.length ? <span className="truncate text-caption text-on-surface-subtle">{s.changes.map((c) => `${c.name} ${showValue(c.to, locale, 16)}`).join(" · ")}</span> : null}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── Details on demand ── */

interface DetailProps {
  node: FlowNode;
  flow: FlowModel;
  link?: FlowLink;
  words: FlowWords;
  locale?: string;
  evaluate?: WhatIfEvaluate;
  tried?: WhatIfResult;
  pathOnly: boolean;
  onPathOnly: (on: boolean) => void;
  onTry: (input: string, value: unknown) => void;
  onFocus: (id: string) => void;
  onClose: () => void;
}

function NodeDetail({ node: n, flow, link, words: w, locale, evaluate, tried, pathOnly, onPathOnly, onTry, onFocus, onClose }: DetailProps) {
  const near = neighbours(flow, n.id);
  const filled = n.reason && n.expression && n.reason.startsWith(n.expression);
  const ref = React.useRef<HTMLElement>(null);
  // A neighbour picked in here replaces the button that was pressed: keep the keyboard in the details.
  React.useEffect(() => {
    const at = document.activeElement;
    if (!at || at === document.body) ref.current?.focus();
  }, [n.id]);
  return (
    <section ref={ref} tabIndex={-1} aria-label={`${w.details}: ${n.title}`} className={cn("flex flex-col gap-3 rounded-md border border-line-brand bg-surface-2 p-3", FOCUS)}>
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="text-label text-on-surface">{n.title}</h3>
          {n.title !== n.label ? <code className="text-caption text-on-surface-subtle">{n.label}</code> : null}
        </div>
        <Button size="icon-sm" variant="ghost" aria-label={w.clearFocus} onClick={onClose}>
          <XIcon />
        </Button>
      </div>
      {n.description && n.description !== n.title ? <Text variant="caption">{n.description}</Text> : null}
      {n.value !== undefined && !n.component ? <span className="text-heading-sm text-on-surface tabular-nums">{showValue(n.value, locale, 80)}</span> : null}
      {n.component ? <ComponentPreview state={n.component.state} words={w} locale={locale} /> : null}
      {link?.note && link.note !== showValue(n.value, locale, 80) ? <span className="text-body-md text-on-surface">{link.note}</span> : null}
      {n.reason ? <span className="text-body-md text-on-surface break-words">{n.reason}</span> : null}
      {n.expression && !n.table && !filled ? <code className="text-code text-on-surface break-all">{n.expression}</code> : null}
      {n.whyNot ? (
        <div className="flex flex-col gap-1">
          <span className="text-caption text-on-surface-subtle">{w.whyNot}</span>
          <ul aria-label={w.whyNot} className="flex flex-col gap-1">
            {n.whyNot.map((x) => (
              <li key={x.rule} className="flex flex-col text-body-md text-on-surface">
                <span className="font-medium">✗ {x.rule}</span>
                <span className="text-caption text-on-surface-subtle">{x.because}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {evaluate && n.kind === "decision" ? <Counterfactuals node={n} flow={flow} evaluate={evaluate} words={w} locale={locale} onTry={onTry} /> : null}
      {evaluate && n.kind === "input" ? <TryValue key={n.id} node={n} flow={flow} evaluate={evaluate} words={w} locale={locale} tried={tried} onTry={onTry} /> : null}
      {tried ? <TrialResult tried={tried} flow={flow} words={w} locale={locale} onStop={() => onTry(tried.input, undefined)} /> : null}
      {n.table ? <RuleList table={n.table} words={w} locale={locale} /> : null}
      <Neighbours title={w.comesFrom} items={near.from} onFocus={onFocus} />
      <Neighbours title={w.affects} items={near.to} onFocus={onFocus} />
      <div className="flex flex-col gap-1.5">
        <p className="text-caption text-on-surface-subtle">{w.pathHint}</p>
        <Button size="sm" variant="outline" className="w-fit" aria-pressed={pathOnly} onClick={() => onPathOnly(!pathOnly)}>
          {pathOnly ? w.wholeTree : w.pathOnly}
        </Button>
      </div>
    </section>
  );
}

/** A rule's output as written ("39.9", "\"evet\"") read as a value, so it is shown the same way as the chosen row's. */
function outputOf(r: ExplainedTable["rules"][number], locale?: string): string {
  if (r.output !== undefined) return showValue(r.output, locale, 40);
  const l = literal(r.then);
  return l ? showValue(l.value, locale, 40) : r.then.join(", ");
}

function literal(then: string[]): { value: unknown } | undefined {
  const t = then.join(", ").trim();
  if (/^-?\d+(\.\d+)?$/.test(t)) return { value: Number(t) };
  if (t.length > 1 && t.startsWith('"') && t.endsWith('"') && !t.slice(1, -1).includes('"')) return { value: t.slice(1, -1) };
  if (t === "true" || t === "false") return { value: t === "true" };
  return undefined;
}

/**
 * A decision table read down, as a narrow panel needs: each row with its conditions marked kept (✓) or failed (✗)
 * against today's values, and the row that won highlighted, as a decision instance view does. Closed at first: the
 * reason and the why-not lines above already say what it shows (progressive disclosure).
 */
function RuleList({ table: t, words: w, locale }: { table: ExplainedTable; words: FlowWords; locale?: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="flex flex-col gap-1.5">
      <CollapsibleTrigger asChild>
        <Button size="sm" variant="link" className="min-h-6 w-fit px-0">
          <ChevronRightIcon aria-hidden className={cn("motion-safe:transition-transform", open ? "rotate-90" : null)} />
          {w.showRows(t.rules.length)}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-1.5">
        <span className="text-caption text-on-surface-subtle">
          {w.tableRows} · {w.policy(t.hitPolicy)}
        </span>
        <ol aria-label={w.tableRows} className="flex flex-col gap-1.5">
          {t.rules.map((r) => {
            const hit = t.hits.includes(r.index);
            return (
              <li key={r.index} className={cn("flex flex-col gap-0.5 rounded-sm border px-2 py-1.5", hit ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-1")}>
                <span className="flex items-baseline gap-2 text-caption">
                  <span className="min-w-0 flex-1 font-medium text-on-surface">
                    {w.row(r.index + 1)}
                    {r.annotation ? ` · ${r.annotation}` : ""}
                  </span>
                  {hit ? <span className="shrink-0 text-on-surface-brand">✓ {w.chosen}</span> : null}
                </span>
                <ul className="flex flex-col">
                  {t.inputs.map((i, k) => (
                    <li key={k} className={cn("flex gap-1.5 text-caption", r.entries[k] === false ? "text-on-surface" : "text-on-surface-subtle")}>
                      <span aria-hidden className="w-3 shrink-0">
                        {r.entries[k] === false ? "✗" : r.entries[k] || r.when[k]?.trim() === "-" ? "✓" : "·"}
                      </span>
                      <span className="min-w-0 break-words">
                        {i.label ?? i.expression}: {r.when[k]?.trim() === "-" ? w.any : testWords(r.when[k] ?? "-", w)}
                        {r.entries[k] === false ? ` (${showValue(i.value, locale, 24)})` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
                <span className="text-caption text-on-surface">→ {outputOf(r, locale)}</span>
              </li>
            );
          })}
        </ol>
      </CollapsibleContent>
    </Collapsible>
  );
}

/* ── What if ── */

function trialLit(flow: FlowModel, t: WhatIfResult, w: FlowWords, locale?: string): Lit {
  const input = flow.nodes.get(t.input);
  const notes = new Map<string, FlowLink>(t.changes.map((c) => [c.node, { node: c.node, note: c.note }]));
  notes.set(t.input, { node: t.input, note: `${showValue(input?.value, locale, 24)} → ${showValue(t.value, locale, 24)}` });
  return { nodes: t.nodes, edges: new Set(flow.edges.filter((e) => t.nodes.has(e.from) && t.nodes.has(e.to)).map((e) => e.id)), notes, marker: w.wouldBe };
}

/** The nearest one-input changes that would give a decision another value, each one click from trying it. */
function Counterfactuals({ node, flow, evaluate, words: w, locale, onTry }: { node: FlowNode; flow: FlowModel; evaluate: WhatIfEvaluate; words: FlowWords; locale?: string; onTry: (input: string, value: unknown) => void }) {
  const list = React.useMemo(() => counterfactuals(flow, evaluate, node.id), [flow, evaluate, node.id]);
  if (!list.length) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-caption text-on-surface-subtle">{w.otherwiseIf}</span>
      <ul aria-label={w.otherwiseIf} className="flex flex-col gap-1">
        {list.map((c) => {
          const said = counterfactualWords(flow, c, w, locale);
          return (
            <li key={c.input}>
              <button type="button" onClick={() => onTry(c.input, c.value)} className={cn("flex w-full flex-col gap-0.5 rounded-sm border border-line bg-surface-1 px-2 py-1.5 text-left hover:bg-overlay-hover", FOCUS)}>
                <span className="text-caption font-medium text-on-surface">{said.sentence}</span>
                {said.via ? <span className="text-caption text-on-surface-subtle break-words">{said.via}</span> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Try a value for an input: suggested values from the tables that test it, or one typed in. */
function TryValue({ node, flow, evaluate, words: w, locale, tried, onTry }: { node: FlowNode; flow: FlowModel; evaluate: WhatIfEvaluate; words: FlowWords; locale?: string; tried?: WhatIfResult; onTry: (input: string, value: unknown) => void }) {
  const [text, setText] = React.useState("");
  const suggestions = React.useMemo(() => suggestionsFor(flow, node.id, evaluate), [flow, node.id, evaluate]);
  const range = rangeWords(node, w, locale);
  const typed = typeof node.value === "boolean" ? undefined : typeof node.value === "number" ? (text.trim() ? Number(text.replace(",", ".")) : Number.NaN) : text;
  const valid = typed !== undefined && !(typeof typed === "number" && Number.isNaN(typed)) && typed !== "";
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-label text-on-surface">{w.whatIf}</span>
      <span className="text-caption text-on-surface-subtle">{w.whatIfHint}</span>
      {suggestions.length ? (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <SuggestionButton key={JSON.stringify(s.value)} on={tried?.input === node.id && JSON.stringify(tried.value) === JSON.stringify(s.value)} onClick={() => onTry(node.id, s.value)}>
              {showValue(s.value, locale, 24)}
              {s.via ? <span className="text-on-surface-subtle">· {flow.nodes.get(s.via.node)?.title ?? s.via.node} {s.via.test}</span> : null}
            </SuggestionButton>
          ))}
        </div>
      ) : null}
      {range ? <span className="text-caption text-on-surface-subtle">{range}</span> : null}
      {typeof node.value === "boolean" ? null : (
        <form
          className="flex gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) onTry(node.id, typed);
          }}
        >
          <Input aria-label={w.valueLabel(node.title)} inputMode={typeof node.value === "number" ? "decimal" : "text"} value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1" />
          <Button type="submit" size="sm" variant="outline" disabled={!valid}>
            {w.tryValue}
          </Button>
        </form>
      )}
    </div>
  );
}

function SuggestionButton({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Button size="sm" variant="outline" aria-pressed={on} className={on ? "bg-selected" : undefined} onClick={onClick}>
      {children}
    </Button>
  );
}

function TrialResult({ tried, flow, words: w, locale, onStop }: { tried: WhatIfResult; flow: FlowModel; words: FlowWords; locale?: string; onStop: () => void }) {
  const title = (id: string) => flow.nodes.get(id)?.title ?? id;
  const groups = [
    { title: w.rows.decisions, items: tried.changes.filter((c) => flow.nodes.get(c.node)?.kind === "decision") },
    { title: w.rows.screen, items: tried.changes.filter((c) => flow.nodes.get(c.node)?.kind === "component") },
  ].filter((g) => g.items.length);
  return (
    <div role="group" aria-live="polite" aria-label={w.ifWere(title(tried.input), showValue(tried.value, locale, 24))} className="flex flex-col gap-1.5 rounded-sm border border-line-brand bg-brand-subtle p-2">
      <span className="text-label text-on-surface">{w.ifWere(title(tried.input), showValue(tried.value, locale, 24))}</span>
      {groups.length ? (
        groups.map((g) => (
          <div key={g.title} className="flex flex-col gap-0.5">
            <span className="text-caption text-on-surface-subtle">{g.title}</span>
            <ul className="flex flex-col gap-0.5">
              {g.items.map((c) => (
                <li key={c.node} className="text-caption text-on-surface break-words">
                  <span className="font-medium">{title(c.node)}</span>: {c.note}
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <span className="text-caption text-on-surface">{w.noChange}</span>
      )}
      <Button size="sm" variant="ghost" className="w-fit" onClick={onStop}>
        {w.stopTrying}
      </Button>
    </div>
  );
}

function Neighbours({ title, items, onFocus }: { title: string; items: { node: FlowNode; edge: FlowEdge }[]; onFocus: (id: string) => void }) {
  if (!items.length) return null;
  return (
    <div className="flex flex-col gap-1">
      <span className="text-caption text-on-surface-subtle">{title}</span>
      <ul aria-label={title} className="flex flex-wrap gap-1.5">
        {items.map(({ node, edge }) => {
          const Icon = iconOf(node);
          return (
            <li key={edge.id}>
              <button
                type="button"
                onClick={() => onFocus(node.id)}
                className={cn("inline-flex max-w-full items-center gap-1.5 rounded-sm border border-line bg-surface-1 px-2 py-1 text-caption text-on-surface hover:bg-overlay-hover", FOCUS)}
              >
                <Icon aria-hidden className="size-icon-sm shrink-0 text-on-surface-subtle" />
                <span className="truncate">{node.title}</span>
                {edge.label ? <code className="truncate text-on-surface-subtle">{edge.label}</code> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
