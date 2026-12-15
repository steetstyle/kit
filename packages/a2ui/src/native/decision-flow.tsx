// The decision flow on native: the same model as web, laid out for a phone. The chosen step's path reads top to
// bottom with arrows between its links; under it the tree in the same rows as web, the step's nodes lit; steps
// scroll sideways. Tap a link or a node for its details.
import { Badge, Button, Icon, Text } from "@kit/ui-native";
import { cn } from "@kit/ui-native/lib/utils";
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
} from "lucide-react-native";
import * as React from "react";
import { Pressable, ScrollView, View } from "react-native";
import type { ComponentState } from "../core/decision-links.ts";
import type { MessageProcessor } from "../core/processor.ts";
import { flowWords, showValue, useDecisionFlow, type FlowEdge, type FlowLink, type FlowModel, type FlowNode, type FlowStep, type FlowWords } from "../react/decision-flow.ts";
import { ACTOR_TONE, clock, decisionWords } from "../react/decisions-model.ts";
import { TableTrace } from "./decisions.tsx";

export interface DecisionFlowProps {
  processor: MessageProcessor;
  surfaceId: string;
  locale?: string;
  className?: string;
}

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

export function DecisionFlow({ processor, surfaceId, locale, className }: DecisionFlowProps) {
  const loc = locale ?? processor.options.locale;
  const w = flowWords(loc);
  const { flow } = useDecisionFlow(processor, surfaceId, loc);
  const [picked, setPicked] = React.useState<number | "latest">("latest");
  const [focus, setFocus] = React.useState<string>();
  if (!flow) return <Text variant="caption">{w.emptyGraph}</Text>;
  const steps = flow.steps;
  const step = picked === "latest" ? steps.at(-1) : (steps.find((s) => s.id === picked) ?? steps.at(-1));
  const index = step ? steps.indexOf(step) : -1;
  const go = (i: number) => setPicked(i >= steps.length - 1 ? "latest" : steps[Math.max(0, i)].id);
  const toggle = (id: string) => setFocus(id === focus ? undefined : id);

  return (
    <View aria-label={w.title} className={cn("min-w-0 gap-4 rounded-lg border border-line bg-surface-1 p-4", className)}>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text variant="h3">{w.title}</Text>
        <Badge appearance="outline">
          <Text>{decisionWords(loc).revision(flow.revision)}</Text>
        </Badge>
      </View>
      {step ? <StepStory step={step} flow={flow} words={w} locale={loc} index={index} total={steps.length} onGo={go} onFocus={toggle} /> : <Text variant="caption">{w.noSteps}</Text>}
      <StepStrip steps={steps} current={step} words={w} locale={loc} onPick={(s) => setPicked(s.id === steps.at(-1)?.id ? "latest" : s.id)} />
      {focus && flow.nodes.has(focus) ? <NodeDetail node={flow.nodes.get(focus)!} flow={flow} step={step} words={w} locale={loc} onClose={() => setFocus(undefined)} /> : null}
      <Tree flow={flow} step={step} words={w} locale={loc} focus={focus} onFocus={toggle} />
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
    <Pressable role="button" accessibilityLabel={`${node.label}${link.note ? `: ${link.note}` : ""}`} onPress={() => onFocus(node.id)} className="min-h-control-sm flex-row items-center gap-2 rounded-sm border border-line bg-surface-1 px-2 py-1.5 active:bg-overlay-pressed">
      <Icon as={iconOf(node)} className="size-icon-sm text-on-surface-subtle" />
      <Text className="text-caption font-medium text-on-surface">{node.label}</Text>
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

function Tree({ flow, step, words: w, locale, focus, onFocus }: { flow: FlowModel; step?: FlowStep; words: FlowWords; locale?: string; focus?: string; onFocus: (id: string) => void }) {
  const lit = new Set(step?.nodes);
  const notes = new Map(step?.chain.map((c) => [c.node, c]));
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
              <NodeCard key={n.id} node={n} lit={lit.has(n.id)} link={notes.get(n.id)} words={w} locale={locale} focused={focus === n.id} onFocus={onFocus} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

function NodeCard({ node: n, lit, link, words: w, locale, focused, onFocus }: { node: FlowNode; lit: boolean; link?: FlowLink; words: FlowWords; locale?: string; focused: boolean; onFocus: (id: string) => void }) {
  return (
    <Pressable
      role="button"
      aria-selected={focused}
      accessibilityLabel={`${n.component ? n.component.type : w.kind[n.kind]}: ${n.label}${lit && link?.note ? `, ${link.note}` : ""}`}
      onPress={() => onFocus(n.id)}
      className={cn("min-w-40 max-w-full gap-1 rounded-md border p-2", lit ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-1 active:bg-overlay-pressed", focused ? "border-line-focus" : null)}
    >
      <View className="flex-row items-center gap-1.5">
        <Icon as={iconOf(n)} className="size-icon-sm text-on-surface-subtle" />
        <Text variant="caption">{n.component ? n.component.type : w.kind[n.kind]}</Text>
        {lit ? <Text className="ml-auto text-caption text-on-surface-brand">● {w.now}</Text> : null}
      </View>
      <Text variant="label">{n.label}</Text>
      <NodeBody node={n} words={w} locale={locale} />
      {lit && link?.note ? <Text className={cn("text-caption font-medium text-on-surface", link.tone && TONE_TEXT[link.tone])}>{link.note}</Text> : null}
    </Pressable>
  );
}

function NodeBody({ node: n, words: w, locale }: { node: FlowNode; words: FlowWords; locale?: string }) {
  if (n.component) return <ComponentPreview state={n.component.state} words={w} locale={locale} />;
  if (n.kind === "input")
    return (
      <>
        <Text variant="code" className="text-on-surface">
          {showValue(n.value, locale)}
        </Text>
        {n.source ? <Text variant="caption">← {n.source}</Text> : null}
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
                  {r.annotation ?? `${r.when.join(", ")} → ${r.then.join(", ")}`}
                </Text>
              );
            })
          : null}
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

function NodeDetail({ node: n, flow, step, words: w, locale, onClose }: { node: FlowNode; flow: FlowModel; step?: FlowStep; words: FlowWords; locale?: string; onClose: () => void }) {
  const into = flow.edges.filter((e) => e.to === n.id);
  const out = flow.edges.filter((e) => e.from === n.id);
  const label = (id: string) => flow.nodes.get(id)?.label ?? id;
  const sentence = (e: FlowEdge, incoming: boolean) => `${incoming ? label(e.from) : n.label} ${w.edge[e.kind]} ${incoming ? n.label : label(e.to)}${e.label ? ` (${e.label})` : ""}`;
  const link = step?.chain.find((c) => c.node === n.id);
  return (
    <View aria-label={`${w.details}: ${n.label}`} className="gap-3 rounded-md border border-line bg-surface-2 p-3">
      <View className="flex-row items-center gap-2">
        <Text variant="label" className="flex-1">
          {w.details}: {n.label}
        </Text>
        <Button size="icon-sm" variant="ghost" aria-label={w.close} onPress={onClose}>
          <Icon as={XIcon} />
        </Button>
      </View>
      {n.description ? <Text variant="caption">{n.description}</Text> : null}
      {link?.note ? <Text>{link.note}</Text> : null}
      {n.table ? <TableTrace t={n.table} words={decisionWords(locale)} /> : null}
      {n.expression && !n.table ? <Text variant="code">{n.expression}</Text> : null}
      {into.map((e) => (
        <Text key={e.id} className="text-body-md text-on-surface">
          ← {sentence(e, true)}
        </Text>
      ))}
      {out.map((e) => (
        <Text key={e.id} className="text-body-md text-on-surface">
          → {sentence(e, false)}
        </Text>
      ))}
    </View>
  );
}
