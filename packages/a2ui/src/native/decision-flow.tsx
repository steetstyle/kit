// The decision flow on native: the same model as web, laid out for a phone. The chosen step's path reads top to
// bottom with arrows between its links; under it the tree in the same rows as web, the step's nodes lit; steps
// scroll sideways. Tap a link or a node for its details.
import { Badge, Button, Collapsible, CollapsibleContent, CollapsibleTrigger, Icon, Input, Text, ToggleGroup, ToggleGroupItem } from "@kit/ui-native";
import { cn } from "@kit/ui-native/lib/utils";
import {
  ChevronDownIcon,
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
} from "lucide-react-native";
import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
import type { ComponentState } from "../core/decision-links.ts";
import type { MessageProcessor } from "../core/processor.ts";
import type { ExplainedTable } from "@kit/decisions";
import {
  counterfactuals,
  counterfactualWords,
  flowWords,
  neighbours,
  onlyPath,
  pathThrough,
  rangeWords,
  showValue,
  suggestionsFor,
  summaryOf,
  testWords,
  useDecisionFlow,
  whatIf,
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

interface Lit {
  nodes: Set<string>;
  notes: Map<string, FlowLink>;
  marker?: string;
}
const NONE: Lit = { nodes: new Set(), notes: new Map() };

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

export function DecisionFlow({ processor, surfaceId, locale, mode: controlled, defaultMode = "now", onModeChange, defaultDensity = "compact", className }: DecisionFlowProps) {
  const loc = locale ?? processor.options.locale;
  const w = flowWords(loc);
  const { flow, engine } = useDecisionFlow(processor, surfaceId, loc);
  const [density, setDensity] = React.useState<DecisionFlowDensity>(defaultDensity);
  const [trial, setTrial] = React.useState<{ input: string; value: unknown }>();
  const [pathOnly, setPathOnly] = React.useState(false);
  const evaluate = React.useMemo<WhatIfEvaluate | undefined>(() => (engine ? (names, inputs) => engine.evaluate(names, { inputs }) : undefined), [engine]);
  const [own, setOwn] = React.useState<DecisionFlowMode>(defaultMode);
  const mode = controlled ?? own;
  const setMode = (m: DecisionFlowMode) => {
    setOwn(m);
    onModeChange?.(m);
  };
  const [picked, setPicked] = React.useState<number | "latest">("latest");
  const [focus, setFocusNow] = React.useState<string>();
  const setFocus = (id?: string) => {
    setFocusNow(id);
    setTrial(undefined);
    if (!id) setPathOnly(false);
  };
  const toggle = (id: string) => setFocus(id === focus ? undefined : id);
  const steps = flow?.steps ?? [];
  const step = picked === "latest" ? steps.at(-1) : (steps.find((s) => s.id === picked) ?? steps.at(-1));
  const tried = React.useMemo(() => (flow && evaluate && trial ? whatIf(flow, evaluate, trial.input, trial.value, w, loc) : undefined), [flow, evaluate, trial, w, loc]);
  const lit = React.useMemo<Lit>(() => {
    if (!flow) return NONE;
    if (tried) {
      const notes = new Map<string, FlowLink>(tried.changes.map((c) => [c.node, { node: c.node, note: c.note }]));
      notes.set(tried.input, { node: tried.input, note: `${showValue(flow.nodes.get(tried.input)?.value, loc, 24)} → ${showValue(tried.value, loc, 24)}` });
      return { nodes: tried.nodes, notes, marker: w.wouldBe };
    }
    if (mode === "steps" && step) return { nodes: new Set(step.nodes), notes: new Map(step.chain.map((c) => [c.node, c])), marker: w.now };
    if (focus && flow.nodes.has(focus)) return { nodes: pathThrough(flow, focus).nodes, notes: new Map() };
    return NONE;
  }, [flow, tried, mode, step, focus, w, loc]);
  const shown = React.useMemo(() => (flow && pathOnly && focus && flow.nodes.has(focus) ? onlyPath(flow, pathThrough(flow, focus).nodes) : flow), [flow, pathOnly, focus]);
  if (!flow || !shown) return <Text variant="caption">{w.emptyGraph}</Text>;
  const index = step ? steps.indexOf(step) : -1;
  const go = (i: number) => setPicked(i >= steps.length - 1 ? "latest" : steps[Math.max(0, i)].id);
  // On a phone the details open right under the line that was tapped, not somewhere off screen.
  const inSummary = !!focus && summaryOf(flow).some((n) => n.id === focus);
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
        onClose={() => setFocus(undefined)}
      />
    ) : null;

  return (
    <View aria-label={w.title} className={cn("min-w-0 gap-4 rounded-lg border border-line bg-surface-1 p-4", className)}>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text variant="h3">{w.title}</Text>
        <Badge appearance="outline">
          <Text>{decisionWords(loc).revision(flow.revision)}</Text>
        </Badge>
      </View>
      <ToggleGroup type="single" variant="outline" size="sm" aria-label={w.modeLabel} value={mode} onValueChange={(v) => v && setMode(v as DecisionFlowMode)}>
        <ToggleGroupItem value="now" aria-label={w.modes.now}>
          <Text>{w.modes.now}</Text>
        </ToggleGroupItem>
        <ToggleGroupItem value="steps" aria-label={`${w.modes.steps} (${steps.length})`}>
          <Text>
            {w.modes.steps} {steps.length}
          </Text>
        </ToggleGroupItem>
      </ToggleGroup>
      {mode === "steps" ? (
        <>
          {step ? <StepStory step={step} flow={flow} words={w} locale={loc} index={index} total={steps.length} onGo={go} onFocus={toggle} /> : <Text variant="caption">{w.noSteps}</Text>}
          <StepStrip steps={steps} current={step} words={w} locale={loc} onPick={(s) => setPicked(s.id === steps.at(-1)?.id ? "latest" : s.id)} />
        </>
      ) : (
        <Summary flow={flow} words={w} locale={loc} focus={focus} onFocus={toggle} detail={detail} />
      )}
      <View className="flex-row flex-wrap items-center gap-2">
        <Text variant="caption">{w.densityLabel}</Text>
        <ToggleGroup type="single" variant="outline" size="sm" aria-label={w.densityLabel} value={density} onValueChange={(v) => v && setDensity(v as DecisionFlowDensity)}>
          <ToggleGroupItem value="compact" aria-label={w.density.compact}>
            <Text>{w.density.compact}</Text>
          </ToggleGroupItem>
          <ToggleGroupItem value="full" aria-label={w.density.full}>
            <Text>{w.density.full}</Text>
          </ToggleGroupItem>
        </ToggleGroup>
      </View>
      {/* The details of a node tapped in the tree open under its row. */}
      <Tree flow={shown} lit={lit} words={w} locale={loc} focus={focus} compact={density === "compact"} detail={detail && !(mode === "now" && inSummary) ? detail : null} onFocus={toggle} />
    </View>
  );
}

function Summary({ flow, words: w, locale, focus, onFocus, detail }: { flow: FlowModel; words: FlowWords; locale?: string; focus?: string; onFocus: (id: string) => void; detail: React.ReactNode }) {
  const items = summaryOf(flow);
  const groups = (["inputs", "decisions", "screen"] as const).map((k) => ({ kind: k, title: w.rows[k], nodes: items.filter((n) => n.row === k) })).filter((g) => g.nodes.length);
  return (
    <View className="gap-3">
      <View className="gap-1">
        <Text variant="label">{w.summary}</Text>
        <Text variant="caption">{w.summaryHint}</Text>
      </View>
      {groups.map((g) => (
        <View key={g.kind} aria-label={g.title} className="gap-1">
          <Text variant="caption">{g.title}</Text>
          {g.nodes.map((n) => (
            <React.Fragment key={n.id}>
              <Pressable
                role="button"
                aria-selected={focus === n.id}
                accessibilityLabel={`${n.title}${n.component ? "" : `: ${showValue(n.value, locale, 40)}`}${n.reason ? `. ${n.reason}` : ""}`}
                onPress={() => onFocus(n.id)}
                className={cn("gap-0.5 rounded-md border px-2.5 py-2", focus === n.id ? "border-line-brand bg-brand-subtle" : "border-line active:bg-overlay-pressed")}
              >
                <View className="flex-row items-baseline gap-2">
                  <Text className="flex-1 text-body-md text-on-surface">{n.title}</Text>
                  {n.component ? null : (
                    <Text numberOfLines={1} className="max-w-40 text-label text-on-surface tabular-nums">
                      {showValue(n.value, locale, 28)}
                    </Text>
                  )}
                </View>
                {n.component ? <ComponentPreview state={n.component.state} words={w} locale={locale} /> : null}
                  {n.reason ? <Text variant="caption">{n.reason}</Text> : null}
                {n.whyNot?.map((x) => (
                  <Text key={x.rule} variant="caption">
                    ✗ <Text className="text-caption font-medium text-on-surface-subtle">{x.rule}</Text>: {x.because}
                  </Text>
                ))}
              </Pressable>
              {focus === n.id ? detail : null}
            </React.Fragment>
          ))}
        </View>
      ))}
    </View>
  );
}

function StepStory({ step, flow, words: w, locale, index, total, onGo, onFocus }: { step: FlowStep; flow: FlowModel; words: FlowWords; locale?: string; index: number; total: number; onGo: (i: number) => void; onFocus: (id: string) => void }) {
  return (
    <View aria-live="polite" className="gap-3 rounded-md border border-line bg-surface-2 p-3">
      <View className="flex-row items-center gap-2">
        <Badge tone={ACTOR_TONE[step.actor]}>
          <Text>{w.actor[step.actor]}</Text>
        </Badge>
        <Text variant="caption" className="flex-1 tabular-nums">
          {clock(step.at, locale)}
        </Text>
        <Button size="icon-sm" variant="ghost" aria-label={w.previous} disabled={index <= 0} onPress={() => onGo(index - 1)}>
          <Icon as={ChevronLeftIcon} />
        </Button>
        <Text variant="caption" className="tabular-nums">
          {index + 1}/{total}
        </Text>
        <Button size="icon-sm" variant="ghost" aria-label={w.next} disabled={index >= total - 1} onPress={() => onGo(index + 1)}>
          <Icon as={ChevronRightIcon} />
        </Button>
      </View>
      <Text variant="label" className={cn(step.tone && TONE_TEXT[step.tone])}>
        {step.title}
      </Text>
      {step.chain.length ? (
        <View aria-label={w.path} className="gap-1">
          {step.chain.map((c, i) => (
            <View key={c.node} className="gap-1">
              {i > 0 ? (
                <Text aria-hidden className="pl-3 text-on-surface-subtlest">
                  ↓
                </Text>
              ) : null}
              <ChainRow link={c} node={flow.nodes.get(c.node)!} onFocus={onFocus} />
            </View>
          ))}
        </View>
      ) : null}
      {step.problems.map((p) => (
        <Text key={p} className="text-body-md text-on-surface-negative">
          {p}
        </Text>
      ))}
    </View>
  );
}

function ChainRow({ link, node, onFocus }: { link: FlowLink; node: FlowNode; onFocus: (id: string) => void }) {
  return (
    <Pressable role="button" accessibilityLabel={`${node.title}${link.note ? `: ${link.note}` : ""}`} onPress={() => onFocus(node.id)} className="min-h-control-sm flex-row items-center gap-2 rounded-sm border border-line bg-surface-1 px-2 py-1.5 active:bg-overlay-pressed">
      <Icon as={iconOf(node)} className="size-icon-sm text-on-surface-subtle" />
      <Text className="text-caption font-medium text-on-surface">{node.title}</Text>
      {link.note ? (
        <Text numberOfLines={2} className={cn("flex-1 text-caption text-on-surface-subtle", link.tone && TONE_TEXT[link.tone])}>
          {link.note}
        </Text>
      ) : null}
    </Pressable>
  );
}

function StepStrip({ steps, current, words: w, locale, onPick }: { steps: FlowStep[]; current?: FlowStep; words: FlowWords; locale?: string; onPick: (s: FlowStep) => void }) {
  return (
    <View className="gap-2">
      <Text variant="label">{w.steps}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2" aria-label={w.stepsLabel}>
        {[...steps].reverse().map((s) => (
          <Pressable
            key={s.id}
            role="button"
            aria-selected={s === current}
            onPress={() => onPick(s)}
            className={cn("w-56 gap-1 rounded-md border p-2", s === current ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-1 active:bg-overlay-pressed")}
          >
            <View className="flex-row items-center gap-1.5">
              <Badge tone={ACTOR_TONE[s.actor]}>
                <Text>{w.actor[s.actor]}</Text>
              </Badge>
              <Text variant="caption" className="ml-auto tabular-nums">
                {clock(s.at, locale)}
              </Text>
            </View>
            <Text numberOfLines={3} className={cn("text-body-md text-on-surface", s.tone && TONE_TEXT[s.tone])}>
              {s.title}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function Tree({ flow, lit, words: w, locale, focus, compact, detail, onFocus }: { flow: FlowModel; lit: Lit; words: FlowWords; locale?: string; focus?: string; compact: boolean; detail: React.ReactNode; onFocus: (id: string) => void }) {
  return (
    <View aria-label={w.canvas} className="gap-4">
      <Text variant="label">{w.canvas}</Text>
      {flow.rows.map((r, i) => (
        <View key={r.id} className="gap-2">
          {i > 0 ? (
            <Text aria-hidden className="text-center text-on-surface-subtlest">
              ↓
            </Text>
          ) : null}
          <Text variant="caption">{r.title}</Text>
          <View className="flex-row flex-wrap gap-2">
            {r.nodes.map((n) => (
              <NodeCard key={n.id} node={n} lit={lit.nodes.has(n.id)} marker={lit.marker} link={lit.notes.get(n.id)} words={w} locale={locale} focused={focus === n.id} compact={compact} onFocus={onFocus} />
            ))}
          </View>
          {detail && r.nodes.some((n) => n.id === focus) ? detail : null}
        </View>
      ))}
    </View>
  );
}

function NodeCard({ node: n, lit, marker, link, words: w, locale, focused, compact, onFocus }: { node: FlowNode; lit: boolean; marker?: string; link?: FlowLink; words: FlowWords; locale?: string; focused: boolean; compact: boolean; onFocus: (id: string) => void }) {
  return (
    <Pressable
      role="button"
      aria-selected={focused}
      accessibilityLabel={`${n.component ? n.component.type : w.kind[n.kind]}: ${n.title}${lit && link?.note ? `, ${link.note}` : ""}`}
      onPress={() => onFocus(n.id)}
      className={cn("min-w-40 max-w-full gap-1 rounded-md border p-2", lit ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-1 active:bg-overlay-pressed", focused ? "border-line-focus" : null)}
    >
      <View className="flex-row items-center gap-1.5">
        <Icon as={iconOf(n)} className="size-icon-sm text-on-surface-subtle" />
        <Text variant="caption">{n.component ? n.component.type : w.kind[n.kind]}</Text>
        {lit && marker ? <Text className="ml-auto text-caption text-on-surface-brand">● {marker}</Text> : null}
      </View>
      <Text variant="label">{n.title}</Text>
      {n.title !== n.label && !n.component && !compact ? <Text variant="caption">{n.label}</Text> : null}
      <NodeBody node={n} words={w} locale={locale} compact={compact} />
      {lit && link?.note ? <Text className={cn("text-caption font-medium text-on-surface", link.tone && TONE_TEXT[link.tone])}>{link.note}</Text> : null}
    </Pressable>
  );
}

function NodeBody({ node: n, words: w, locale, compact }: { node: FlowNode; words: FlowWords; locale?: string; compact: boolean }) {
  if (n.component) return <ComponentPreview state={n.component.state} words={w} locale={locale} />;
  if (compact)
    return n.kind === "input" || n.kind === "decision" || n.kind === "machine" ? (
      <Text variant="code" numberOfLines={2} className="text-on-surface">
        {showValue(n.value, locale)}
      </Text>
    ) : n.on?.length ? (
      <Text variant="caption" numberOfLines={1}>
        {n.on.join(", ")}
      </Text>
    ) : null;
  if (n.kind === "input")
    return (
      <>
        <Text variant="code" className="text-on-surface">
          {showValue(n.value, locale)}
        </Text>
        {n.reason ? <Text variant="caption">{n.reason}</Text> : null}
      </>
    );
  if (n.kind === "decision")
    return (
      <>
        <Text variant="code" className="text-on-surface">
          = {showValue(n.value, locale)}
        </Text>
        {n.table
          ? n.table.rules.map((r) => {
              const hit = n.table!.hits.includes(r.index);
              return (
                <Text key={r.index} className={cn("text-caption", hit ? "font-medium text-on-surface" : "text-on-surface-subtle")}>
                  {hit ? "✓ " : "   "}
                  {r.annotation ?? (r.when.every((c) => c.trim() === "-") ? w.otherwise : `${r.when.join(", ")} → ${r.then.join(", ")}`)}
                </Text>
              );
            })
          : n.reason ? (
              <Text variant="caption" numberOfLines={3}>
                {n.reason}
              </Text>
            ) : null}
      </>
    );
  if (n.kind === "rule")
    return (
      <>
        {n.on?.length ? (
          <Text variant="caption">
            {w.onEvent}: {n.on.join(", ")}
          </Text>
        ) : null}
        {n.does?.map((d) => (
          <Text key={d} variant="code" className="text-caption text-on-surface">
            {d}
          </Text>
        ))}
      </>
    );
  return null;
}

function ComponentPreview({ state: s, words: w, locale }: { state: ComponentState; words: FlowWords; locale?: string }) {
  switch (s.kind) {
    case "slider":
      return (
        <View className="flex-row items-center gap-2">
          <View aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
            <View className="h-full rounded-full bg-brand" style={{ width: `${Math.round(s.ratio * 100)}%` }} />
          </View>
          <Text className="text-caption text-on-surface tabular-nums">{s.value.toLocaleString(locale)}</Text>
        </View>
      );
    case "toggle":
      return (
        <View className="flex-row items-center gap-2">
          <View aria-hidden className={cn("h-4 w-7 flex-row items-center rounded-full p-0.5", s.on ? "justify-end bg-brand" : "justify-start bg-surface-3")}>
            <View className="size-3 rounded-full bg-surface-1" />
          </View>
          <Text className="text-caption text-on-surface">{s.on ? w.yes : w.no}</Text>
        </View>
      );
    case "field":
      return (
        <View className="rounded-sm border border-line-input bg-surface-1 px-2 py-0.5">
          <Text numberOfLines={1} className="text-caption text-on-surface">
            {s.text || w.empty}
          </Text>
        </View>
      );
    case "button":
      return (
        <View className="self-start rounded-sm border border-line-control px-2 py-0.5">
          <Text className="text-caption font-medium text-on-surface">{s.text}</Text>
        </View>
      );
    case "show":
      return (
        <View className="flex-row items-center gap-1.5">
          <Icon as={s.visible ? EyeIcon : EyeOffIcon} className="size-icon-sm text-on-surface" />
          <Text className="text-caption text-on-surface">{s.visible ? w.visible : w.hidden}</Text>
        </View>
      );
    case "rows":
      return (
        <View className="gap-0.5">
          {s.rows.map((r) => (
            <View key={r.label} className="flex-row justify-between gap-3">
              <Text className={cn("text-caption", r.decided ? "text-on-surface" : "text-on-surface-subtle")}>{r.label}</Text>
              <Text className="text-caption font-medium text-on-surface tabular-nums">{r.text}</Text>
            </View>
          ))}
        </View>
      );
    case "text":
      return (
        <Text numberOfLines={2} className="text-caption text-on-surface">
          {s.text}
        </Text>
      );
  }
}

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
  return (
    <View aria-label={`${w.details}: ${n.title}`} className="gap-3 rounded-md border border-line-brand bg-surface-2 p-3">
      <View className="flex-row items-start gap-2">
        <View className="flex-1">
          <Text variant="label">{n.title}</Text>
          {n.title !== n.label ? <Text variant="caption">{n.label}</Text> : null}
        </View>
        <Button size="icon-sm" variant="ghost" aria-label={w.clearFocus} onPress={onClose}>
          <Icon as={XIcon} />
        </Button>
      </View>
      {n.description && n.description !== n.title ? <Text variant="caption">{n.description}</Text> : null}
      {n.value !== undefined && !n.component ? <Text variant="h3">{showValue(n.value, locale, 80)}</Text> : null}
      {n.component ? <ComponentPreview state={n.component.state} words={w} locale={locale} /> : null}
      {link?.note && link.note !== showValue(n.value, locale, 80) ? <Text>{link.note}</Text> : null}
      {n.reason ? <Text>{n.reason}</Text> : null}
      {n.expression && !n.table && !filled ? <Text variant="code">{n.expression}</Text> : null}
      {n.whyNot ? (
        <View aria-label={w.whyNot} className="gap-1">
          <Text variant="caption">{w.whyNot}</Text>
          {n.whyNot.map((x) => (
            <View key={x.rule}>
              <Text className="text-body-md font-medium text-on-surface">✗ {x.rule}</Text>
              <Text variant="caption">{x.because}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {evaluate && n.kind === "decision" ? <Counterfactuals node={n} flow={flow} evaluate={evaluate} words={w} locale={locale} onTry={onTry} /> : null}
      {evaluate && n.kind === "input" ? <TryValue key={n.id} node={n} flow={flow} evaluate={evaluate} words={w} locale={locale} tried={tried} onTry={onTry} /> : null}
      {tried ? <TrialResult tried={tried} flow={flow} words={w} locale={locale} onStop={() => onTry(tried.input, undefined)} /> : null}
      {n.table ? <RuleList table={n.table} words={w} locale={locale} /> : null}
      <Neighbours title={w.comesFrom} items={near.from} onFocus={onFocus} />
      <Neighbours title={w.affects} items={near.to} onFocus={onFocus} />
      <View className="gap-1.5">
        <Text variant="caption">{w.pathHint}</Text>
        <Button size="sm" variant="outline" className="self-start" aria-selected={pathOnly} onPress={() => onPathOnly(!pathOnly)}>
          <Text>{pathOnly ? w.wholeTree : w.pathOnly}</Text>
        </Button>
      </View>
    </View>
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
 * A decision table read down: each row with its conditions kept (✓) or failed (✗) against today's values. Closed at
 * first: the reason and the why-not lines above already say what it shows.
 */
function RuleList({ table: t, words: w, locale }: { table: ExplainedTable; words: FlowWords; locale?: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="gap-1.5">
      <CollapsibleTrigger asChild>
        <Button size="sm" variant="link" className="min-h-6 self-start px-0">
          <Icon as={open ? ChevronDownIcon : ChevronRightIcon} />
          <Text>{w.showRows(t.rules.length)}</Text>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <View aria-label={w.tableRows} className="gap-1.5">
          <Text variant="caption">
            {w.tableRows} · {w.policy(t.hitPolicy)}
          </Text>
          {t.rules.map((r) => {
            const hit = t.hits.includes(r.index);
            return (
              <View key={r.index} className={cn("gap-0.5 rounded-sm border px-2 py-1.5", hit ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-1")}>
                <View className="flex-row items-baseline gap-2">
                  <Text className="flex-1 text-caption font-medium text-on-surface">
                    {w.row(r.index + 1)}
                    {r.annotation ? ` · ${r.annotation}` : ""}
                  </Text>
                  {hit ? <Text className="text-caption text-on-surface-brand">✓ {w.chosen}</Text> : null}
                </View>
                {t.inputs.map((i, k) => (
                  <Text key={k} className={cn("text-caption", r.entries[k] === false ? "text-on-surface" : "text-on-surface-subtle")}>
                    {r.entries[k] === false ? "✗" : r.entries[k] || r.when[k]?.trim() === "-" ? "✓" : "·"} {i.label ?? i.expression}: {r.when[k]?.trim() === "-" ? w.any : testWords(r.when[k] ?? "-", w)}
                    {r.entries[k] === false ? ` (${showValue(i.value, locale, 24)})` : ""}
                  </Text>
                ))}
                <Text className="text-caption text-on-surface">→ {outputOf(r, locale)}</Text>
              </View>
            );
          })}
        </View>
      </CollapsibleContent>
    </Collapsible>
  );
}

function Counterfactuals({ node, flow, evaluate, words: w, locale, onTry }: { node: FlowNode; flow: FlowModel; evaluate: WhatIfEvaluate; words: FlowWords; locale?: string; onTry: (input: string, value: unknown) => void }) {
  const list = React.useMemo(() => counterfactuals(flow, evaluate, node.id), [flow, evaluate, node.id]);
  if (!list.length) return null;
  return (
    <View aria-label={w.otherwiseIf} className="gap-1">
      <Text variant="caption">{w.otherwiseIf}</Text>
      {list.map((c) => {
        const said = counterfactualWords(flow, c, w, locale);
        return (
          <Pressable key={c.input} role="button" accessibilityLabel={said.via ? `${said.sentence}. ${said.via}` : said.sentence} onPress={() => onTry(c.input, c.value)} className="gap-0.5 rounded-sm border border-line bg-surface-1 px-2 py-1.5 active:bg-overlay-pressed">
            <Text className="text-caption font-medium text-on-surface">{said.sentence}</Text>
            {said.via ? <Text variant="caption">{said.via}</Text> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function TryValue({ node, flow, evaluate, words: w, locale, tried, onTry }: { node: FlowNode; flow: FlowModel; evaluate: WhatIfEvaluate; words: FlowWords; locale?: string; tried?: WhatIfResult; onTry: (input: string, value: unknown) => void }) {
  const [text, setText] = React.useState("");
  const suggestions = React.useMemo(() => suggestionsFor(flow, node.id, evaluate), [flow, node.id, evaluate]);
  const range = rangeWords(node, w, locale);
  const typed = typeof node.value === "boolean" ? undefined : typeof node.value === "number" ? (text.trim() ? Number(text.replace(",", ".")) : Number.NaN) : text;
  const valid = typed !== undefined && !(typeof typed === "number" && Number.isNaN(typed)) && typed !== "";
  return (
    <View className="gap-1.5">
      <Text variant="label">{w.whatIf}</Text>
      <Text variant="caption">{w.whatIfHint}</Text>
      {suggestions.length ? (
        <View className="flex-row flex-wrap gap-1.5">
          {suggestions.map((s) => {
            const on = tried?.input === node.id && JSON.stringify(tried.value) === JSON.stringify(s.value);
            const via = s.via ? ` · ${flow.nodes.get(s.via.node)?.title ?? s.via.node} ${s.via.test}` : "";
            return (
              <Button key={JSON.stringify(s.value)} size="sm" variant="outline" aria-selected={on} className={on ? "bg-selected" : undefined} onPress={() => onTry(node.id, s.value)}>
                <Text>
                  {showValue(s.value, locale, 24)}
                  {via ? <Text className="text-on-surface-subtle">{via}</Text> : null}
                </Text>
              </Button>
            );
          })}
        </View>
      ) : null}
      {range ? <Text variant="caption">{range}</Text> : null}
      {typeof node.value === "boolean" ? null : (
        <View className="flex-row gap-1.5">
          <Input
            aria-label={w.valueLabel(node.title)}
            keyboardType={typeof node.value === "number" ? "decimal-pad" : "default"}
            autoCapitalize="none"
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => valid && onTry(node.id, typed)}
            className="flex-1"
          />
          <Button size="sm" variant="outline" disabled={!valid} onPress={() => valid && onTry(node.id, typed)}>
            <Text>{w.tryValue}</Text>
          </Button>
        </View>
      )}
    </View>
  );
}

function TrialResult({ tried, flow, words: w, locale, onStop }: { tried: WhatIfResult; flow: FlowModel; words: FlowWords; locale?: string; onStop: () => void }) {
  const title = (id: string) => flow.nodes.get(id)?.title ?? id;
  const groups = [
    { title: w.rows.decisions, items: tried.changes.filter((c) => flow.nodes.get(c.node)?.kind === "decision") },
    { title: w.rows.screen, items: tried.changes.filter((c) => flow.nodes.get(c.node)?.kind === "component") },
  ].filter((g) => g.items.length);
  return (
    <View aria-live="polite" aria-label={w.ifWere(title(tried.input), showValue(tried.value, locale, 24))} className="gap-1.5 rounded-sm border border-line-brand bg-brand-subtle p-2">
      <Text variant="label">{w.ifWere(title(tried.input), showValue(tried.value, locale, 24))}</Text>
      {groups.length ? (
        groups.map((g) => (
          <View key={g.title} className="gap-0.5">
            <Text variant="caption">{g.title}</Text>
            {g.items.map((c) => (
              <Text key={c.node} className="text-caption text-on-surface">
                <Text className="text-caption font-medium text-on-surface">{title(c.node)}</Text>: {c.note}
              </Text>
            ))}
          </View>
        ))
      ) : (
        <Text variant="caption">{w.noChange}</Text>
      )}
      <Button size="sm" variant="ghost" className="self-start" onPress={onStop}>
        <Text>{w.stopTrying}</Text>
      </Button>
    </View>
  );
}

function Neighbours({ title, items, onFocus }: { title: string; items: { node: FlowNode; edge: FlowEdge }[]; onFocus: (id: string) => void }) {
  if (!items.length) return null;
  return (
    <View aria-label={title} className="gap-1">
      <Text variant="caption">{title}</Text>
      <View className="flex-row flex-wrap gap-1.5">
        {items.map(({ node, edge }) => (
          <Pressable key={edge.id} role="button" accessibilityLabel={node.title} onPress={() => onFocus(node.id)} className="max-w-full flex-row items-center gap-1.5 rounded-sm border border-line bg-surface-1 px-2 py-1 active:bg-overlay-pressed">
            <Icon as={iconOf(node)} className="size-icon-sm text-on-surface-subtle" />
            <Text numberOfLines={1} className="text-caption text-on-surface">
              {node.title}
              {edge.label ? ` · ${edge.label}` : ""}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
