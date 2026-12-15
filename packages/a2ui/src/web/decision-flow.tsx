"use client";

// The decision flow on web: the decision tree from what the user touches down to what changes on screen, the steps
// beside it, and the path of the chosen step lit up. Pick a step to see its path; pick a node for its details.
import { Badge, Button, cn, Text } from "@kit/ui";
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
import type { ComponentState } from "../core/decision-links.ts";
import type { MessageProcessor } from "../core/processor.ts";
import { flowWords, rowColumns, showValue, useDecisionFlow, type FlowEdge, type FlowLink, type FlowModel, type FlowNode, type FlowStep, type FlowWords } from "../react/decision-flow.ts";
import { ACTOR_TONE, clock, decisionWords } from "../react/decisions-model.ts";
import { TableTrace } from "./decisions.tsx";

export interface DecisionFlowProps {
  processor: MessageProcessor;
  surfaceId: string;
  locale?: string;
  className?: string;
}

const FOCUS = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus";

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

/** The decision engine of a surface as one picture: tree, steps, and the path of the chosen step. */
export function DecisionFlow({ processor, surfaceId, locale, className }: DecisionFlowProps) {
  const loc = locale ?? processor.options.locale;
  const w = flowWords(loc);
  const { flow } = useDecisionFlow(processor, surfaceId, loc);
  // "latest" follows new steps; picking an older one holds it until "latest" is picked again.
  const [picked, setPicked] = React.useState<number | "latest">("latest");
  const [focus, setFocus] = React.useState<string>();
  if (!flow) return <Text variant="caption">{w.emptyGraph}</Text>;
  const steps = flow.steps;
  const step = picked === "latest" ? steps.at(-1) : (steps.find((s) => s.id === picked) ?? steps.at(-1));
  const index = step ? steps.indexOf(step) : -1;
  const go = (i: number) => setPicked(i >= steps.length - 1 ? "latest" : steps[Math.max(0, i)].id);

  return (
    <section aria-label={w.title} className={cn("flex min-w-0 flex-col gap-4 rounded-lg border border-line bg-surface-1 p-4", className)}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-heading-sm text-on-surface">{w.title}</h2>
        <div className="flex flex-wrap items-center gap-1.5">
          {(["user", "agent", "app"] as const).map((a) => (
            <Badge key={a} tone={ACTOR_TONE[a]}>
              {w.actor[a]}
            </Badge>
          ))}
          <Badge appearance="outline">{decisionWords(loc).revision(flow.revision)}</Badge>
        </div>
      </header>
      {step ? <StepStory step={step} flow={flow} words={w} locale={loc} index={index} total={steps.length} onGo={go} onFocus={setFocus} /> : <Text variant="caption">{w.noSteps}</Text>}
      <div className="flex min-w-0 flex-col items-start gap-4 xl:flex-row">
        <FlowCanvas flow={flow} step={step} words={w} locale={loc} focus={focus} onFocus={(id) => setFocus(id === focus ? undefined : id)} />
        <StepList steps={steps} current={step} words={w} locale={loc} onPick={(s) => setPicked(s.id === steps.at(-1)?.id ? "latest" : s.id)} />
      </div>
      {focus && flow.nodes.has(focus) ? <NodeDetail node={flow.nodes.get(focus)!} flow={flow} step={step} words={w} locale={loc} onClose={() => setFocus(undefined)} /> : null}
    </section>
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
  const Icon = node.component ? (COMPONENT_ICON[node.component.type] ?? TypeIcon) : KIND_ICON[node.kind];
  return (
    <button
      type="button"
      onClick={() => onFocus(node.id)}
      className={cn("inline-flex max-w-72 items-center gap-1.5 rounded-sm border border-line bg-surface-1 px-2 py-1 text-caption text-on-surface hover:bg-overlay-hover", FOCUS)}
    >
      <Icon aria-hidden className="size-icon-sm shrink-0 text-on-surface-subtle" />
      <span className="font-medium">{node.label}</span>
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

function FlowCanvas({ flow, step, words: w, locale, focus, onFocus }: { flow: FlowModel; step?: FlowStep; words: FlowWords; locale?: string; focus?: string; onFocus: (id: string) => void }) {
  const box = React.useRef<HTMLDivElement>(null);
  const [lines, setLines] = React.useState<Line[]>([]);
  const [width, setWidth] = React.useState(0);
  // As many columns as cards fit, up to the widest row; each card goes in the column under its sources.
  const columns = Math.max(1, Math.min(Math.max(...flow.rows.map((r) => r.nodes.length)), Math.floor((width + 20) / (176 + 20)) || 1));
  const lit = React.useMemo(() => new Set(step?.nodes), [step]);
  const litEdges = React.useMemo(() => new Set(step?.edges), [step]);
  const notes = React.useMemo(() => new Map(step?.chain.map((c) => [c.node, c])), [step]);

  // Arrows are measured from the drawn cards, so they follow wrapping rows and any width.
  const measure = React.useCallback(() => {
    const root = box.current;
    if (!root) return;
    const origin = root.getBoundingClientRect();
    setWidth(origin.width);
    const rect = (id: string) => {
      // kit-allow: a CSS selector for the measured card, not a class
      const el = root.querySelector<HTMLElement>(`[data-flow-node="${CSS.escape(id)}"]`);
      if (!el) return undefined;
      const r = el.getBoundingClientRect();
      return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
    };
    const next: Line[] = [];
    for (const e of flow.edges) {
      const a = rect(e.from);
      const b = rect(e.to);
      if (!a || !b) continue;
      next.push({ id: e.id, d: path(a, b), lit: litEdges.has(e.id), dashed: e.kind === "reads" && b.y < a.y });
    }
    // Lit arrows last, so they are drawn on top.
    setLines(next.sort((x, y) => Number(x.lit) - Number(y.lit)));
  }, [flow, litEdges]);

  React.useLayoutEffect(() => {
    measure();
    const root = box.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
    // columns: the cards moved, so the arrows are measured again.
  }, [measure, columns]);

  return (
    <div ref={box} role="group" aria-label={w.canvas} className="relative w-full min-w-0 flex-1">
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <defs>
          <marker id="kit-flow-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            {/* kit-allow: SVG fills have no bg-* utility; fill-line is the same role as border-line */}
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
            className={l.lit ? "stroke-line-brand" : "stroke-line"}
            strokeWidth={l.lit ? 2 : 1}
            strokeDasharray={l.dashed ? "4 3" : undefined}
            markerEnd={`url(#${l.lit ? "kit-flow-arrow-lit" : "kit-flow-arrow"})`}
          />
        ))}
      </svg>
      <ol className="relative flex flex-col gap-10">
        {flow.rows.map((r) => (
          <li key={r.id} className="flex flex-col gap-2">
            <span className="text-caption text-on-surface-subtle">{r.title}</span>
            <ul className="grid items-start gap-x-5 gap-y-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
              {r.nodes.map((n, i) => (
                <li key={n.id} style={cols(r.nodes, columns)?.[i] === undefined ? undefined : { gridColumnStart: cols(r.nodes, columns)![i] + 1, gridRowStart: 1 }}>
                  <NodeCard node={n} lit={lit.has(n.id)} link={notes.get(n.id)} words={w} locale={locale} focused={focus === n.id} onFocus={onFocus} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}

const cols = (nodes: FlowNode[], columns: number) => rowColumns(nodes.map((n) => n.x ?? 0.5), columns);

type Box = { x: number; y: number; w: number; h: number };
/** Down the tree: bottom centre to top centre. In one row: side to side. Up (a guard reading a later decision): top to bottom. */
function path(a: Box, b: Box): string {
  const ax = a.x + a.w / 2;
  const bx = b.x + b.w / 2;
  if (b.y >= a.y + a.h - 1) {
    const y1 = a.y + a.h;
    const y2 = b.y - 2;
    const dy = Math.max(24, (y2 - y1) / 2);
    return `M${ax},${y1} C${ax},${y1 + dy} ${bx},${y2 - dy} ${bx},${y2}`;
  }
  if (b.y + b.h <= a.y + 1) {
    const y1 = a.y;
    const y2 = b.y + b.h + 2;
    const dy = Math.max(24, (y1 - y2) / 2);
    return `M${ax},${y1} C${ax},${y1 - dy} ${bx},${y2 + dy} ${bx},${y2}`;
  }
  const right = b.x > a.x;
  const x1 = right ? a.x + a.w : a.x;
  const x2 = right ? b.x - 2 : b.x + b.w + 2;
  const y1 = a.y + a.h / 2;
  const y2 = b.y + b.h / 2;
  const dx = Math.max(16, Math.abs(x2 - x1) / 2) * (right ? 1 : -1);
  return `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
}

function NodeCard({ node: n, lit, link, words: w, locale, focused, onFocus }: { node: FlowNode; lit: boolean; link?: FlowLink; words: FlowWords; locale?: string; focused: boolean; onFocus: (id: string) => void }) {
  const Icon = n.component ? (COMPONENT_ICON[n.component.type] ?? TypeIcon) : KIND_ICON[n.kind];
  return (
    <button
      type="button"
      data-flow-node={n.id}
      aria-pressed={focused}
      onClick={() => onFocus(n.id)}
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
        {lit ? <span className="ml-auto shrink-0 text-on-surface-brand">● {w.now}</span> : null}
      </span>
      <span className="text-label text-on-surface">{n.label}</span>
      <NodeBody node={n} words={w} locale={locale} />
      {lit && link?.note ? <span className={cn("text-caption font-medium text-on-surface", link.tone && TONE_TEXT[link.tone])}>{link.note}</span> : null}
    </button>
  );
}

function NodeBody({ node: n, words: w, locale }: { node: FlowNode; words: FlowWords; locale?: string }) {
  if (n.component) return <ComponentPreview state={n.component.state} words={w} locale={locale} />;
  if (n.kind === "input")
    return (
      <>
        <span className="text-code text-on-surface">{showValue(n.value, locale)}</span>
        {n.source ? <span className="text-caption text-on-surface-subtle">← {n.source}</span> : null}
      </>
    );
  if (n.kind === "decision")
    return (
      <>
        <span className="text-code text-on-surface">= {showValue(n.value, locale)}</span>
        {n.table ? (
          <ol className="flex flex-col gap-0.5 border-t border-line pt-1.5">
            {n.table.rules.map((r) => {
              const hit = n.table!.hits.includes(r.index);
              return (
                <li key={r.index} className={cn("flex gap-1.5 text-caption", hit ? "font-medium text-on-surface" : "text-on-surface-subtle")}>
                  <span aria-hidden className="w-3 shrink-0">
                    {hit ? "✓" : r.matched ? "·" : ""}
                  </span>
                  <span className="min-w-0 break-words">{r.annotation ?? `${r.when.join(", ")} → ${r.then.join(", ")}`}</span>
                  {hit ? <span className="sr-only">{w.chosen}</span> : null}
                </li>
              );
            })}
          </ol>
        ) : n.expression ? (
          <code className="line-clamp-2 text-caption text-on-surface-subtle break-all">{n.expression}</code>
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
    <div className="flex w-full min-w-0 shrink-0 flex-col gap-2 xl:w-72">
      <h3 className="text-label text-on-surface">{w.steps}</h3>
      <ol aria-label={w.stepsLabel} className="flex max-h-160 flex-col gap-1.5 overflow-y-auto">
        {[...steps].reverse().map((s) => (
          <li key={s.id}>
            <button
              type="button"
              aria-current={s === current ? "step" : undefined}
              onClick={() => onPick(s)}
              className={cn(
                "flex w-full flex-col gap-1 rounded-md border p-2 text-left",
                s === current ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-1 hover:bg-overlay-hover",
                FOCUS,
              )}
            >
              <span className="flex items-center gap-1.5">
                <Badge tone={ACTOR_TONE[s.actor]}>{w.actor[s.actor]}</Badge>
                <span className="ml-auto text-caption text-on-surface-subtle tabular-nums">{clock(s.at, locale)}</span>
              </span>
              <span className={cn("text-body-md text-on-surface", s.tone && TONE_TEXT[s.tone])}>{s.title}</span>
              {s.changes.length ? (
                <span className="truncate text-caption text-on-surface-subtle">{s.changes.map((c) => `${c.name} ${showValue(c.to, locale, 16)}`).join(" · ")}</span>
              ) : null}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── Details on demand ── */

function NodeDetail({ node: n, flow, step, words: w, locale, onClose }: { node: FlowNode; flow: FlowModel; step?: FlowStep; words: FlowWords; locale?: string; onClose: () => void }) {
  const into = flow.edges.filter((e) => e.to === n.id);
  const out = flow.edges.filter((e) => e.from === n.id);
  const label = (id: string) => flow.nodes.get(id)?.label ?? id;
  const sentence = (e: FlowEdge, incoming: boolean) => `${incoming ? label(e.from) : n.label} ${w.edge[e.kind]} ${incoming ? n.label : label(e.to)}${e.label ? ` (${e.label})` : ""}`;
  const link = step?.chain.find((c) => c.node === n.id);
  return (
    <section aria-label={`${w.details}: ${n.label}`} className="flex flex-col gap-3 rounded-md border border-line bg-surface-2 p-3">
      <div className="flex items-center gap-2">
        <h3 className="min-w-0 flex-1 text-label text-on-surface">
          {w.details}: {n.label}
        </h3>
        <Button size="icon-sm" variant="ghost" aria-label={w.close} onClick={onClose}>
          <XIcon />
        </Button>
      </div>
      {n.description ? <Text variant="caption">{n.description}</Text> : null}
      {link?.note ? <span className="text-body-md text-on-surface">{link.note}</span> : null}
      {n.table ? <TableTrace t={n.table} words={decisionWords(locale)} /> : null}
      {n.expression && !n.table ? <code className="text-code text-on-surface break-all">{n.expression}</code> : null}
      {into.length + out.length ? (
        <ul className="flex flex-col gap-1">
          {into.map((e) => (
            <li key={e.id} className="text-body-md text-on-surface">
              ← {sentence(e, true)}
            </li>
          ))}
          {out.map((e) => (
            <li key={e.id} className="text-body-md text-on-surface">
              → {sentence(e, false)}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
