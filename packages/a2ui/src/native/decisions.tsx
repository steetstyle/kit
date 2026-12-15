// The decision inspector on native: the same three views as web (graph, journal, why), laid out for a phone:
// the graph scrolls sideways, table rows become stacked rows.
import type { DecisionEngine, ExplainedTable, Explanation } from "@kit/decisions";
import { Badge, Button, Tabs, TabsContent, TabsList, TabsTrigger, Text } from "@kit/ui-native";
import { cn } from "@kit/ui-native/lib/utils";
import * as React from "react";
import { ScrollView, View } from "react-native";
import {
  ACTOR_TONE,
  cellMark,
  clock,
  columns,
  decisionWords,
  describeEntry,
  explainable,
  formatValue,
  links,
  useDecisionEngine,
  type ActorFilter,
  type DecisionWords,
  type InspectorTab,
} from "../react/decisions-model.ts";

export interface DecisionsInspectorProps {
  /** processor.decisions(surfaceId), or any DecisionEngine. */
  engine: DecisionEngine | undefined;
  /** Labels in Turkish for "tr", English otherwise. */
  locale?: string;
  defaultTab?: InspectorTab;
  className?: string;
}

const KIND_TONE = { input: "info", decision: "brand", rule: "warning", machine: "positive", function: "neutral" } as const;
const TEXT_TONE = { negative: "text-on-surface-negative", warning: "text-on-surface-warning", positive: "text-on-surface-positive" } as const;
const ACTORS: ActorFilter[] = ["all", "agent", "user", "app", "engine"];

export function DecisionsInspector({ engine, locale, defaultTab = "graph", className }: DecisionsInspectorProps) {
  const w = decisionWords(locale);
  const { view, journal, version } = useDecisionEngine(engine);
  const [tab, setTab] = React.useState<InspectorTab>(defaultTab);
  const [focus, setFocus] = React.useState<string>();
  if (!engine || !view || !view.nodes.length)
    return (
      <View aria-label={w.title} className={cn("rounded-lg border border-line bg-surface-1 p-4", className)}>
        <Text variant="caption">{w.empty}</Text>
      </View>
    );
  const why = (id: string) => {
    setFocus(id);
    setTab("why");
  };
  return (
    <View aria-label={w.title} className={cn("min-w-0 gap-3 rounded-lg border border-line bg-surface-1 p-4", className)}>
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text variant="h3">{w.title}</Text>
        <Badge appearance="outline">
          <Text>{w.revision(view.revision)}</Text>
        </Badge>
      </View>
      <Tabs value={tab} onValueChange={(v) => setTab(v as InspectorTab)}>
        <TabsList>
          {(["graph", "journal", "why"] as const).map((t) => (
            <TabsTrigger key={t} value={t}>
              <Text>{w.tabs[t]}</Text>
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="graph">
          <Graph engine={engine} words={w} onWhy={why} version={version} />
        </TabsContent>
        <TabsContent value="journal">
          <Journal entries={journal} words={w} locale={locale} />
        </TabsContent>
        <TabsContent value="why">
          <Why engine={engine} words={w} focus={focus} onFocus={setFocus} version={version} />
        </TabsContent>
      </Tabs>
    </View>
  );
}

function Graph({ engine, words: w, onWhy, version }: { engine: DecisionEngine; words: DecisionWords; onWhy: (id: string) => void; version: number }) {
  const view = React.useMemo(() => engine.view(), [engine, version]);
  const active = new Set(view.active);
  return (
    <ScrollView horizontal aria-label={w.graphLabel} contentContainerClassName="items-start gap-2 pb-2">
      {columns(view).map((col, i) => (
        <React.Fragment key={i}>
          {i ? (
            <Text aria-hidden className="self-center text-on-surface-subtlest">
              →
            </Text>
          ) : null}
          <View role="list" className="w-48 gap-2">
            {col.map((n) => {
              const l = links(view, n.id);
              const on = active.has(n.id);
              const value = n.kind === "rule" || n.kind === "function" ? undefined : view.values[n.id];
              return (
                <View key={n.id} role="listitem" className={cn("gap-1 rounded-md border p-2", on ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-2")}>
                  <View className="flex-row flex-wrap items-center gap-1.5">
                    <Badge tone={KIND_TONE[n.kind]}>
                      <Text>{w.kinds[n.kind]}</Text>
                    </Badge>
                    {on ? <Text className="text-caption text-on-surface">● {w.lastRun}</Text> : null}
                  </View>
                  <Text className="text-label">{n.label}</Text>
                  {value !== undefined ? <Text className="text-code">{formatValue(value)}</Text> : null}
                  {n.detail ? <Text className="text-caption text-on-surface-subtle">{n.detail}</Text> : null}
                  <Links label={w.needs} names={l.needs} />
                  <Links label={w.triggeredBy} names={l.triggeredBy} />
                  <Links label={w.sets} names={l.sets} />
                  <Links label={w.calls} names={l.calls} />
                  {n.kind === "decision" ? (
                    <Button size="sm" variant="ghost" className="self-start" onPress={() => onWhy(n.id)} aria-label={`${w.why}: ${n.label}`}>
                      <Text>{w.tabs.why}</Text>
                    </Button>
                  ) : null}
                </View>
              );
            })}
          </View>
        </React.Fragment>
      ))}
    </ScrollView>
  );
}

function Links({ label, names }: { label: string; names: string[] }) {
  if (!names.length) return null;
  return (
    <Text className="text-caption text-on-surface-subtle">
      {label}: <Text className="text-caption text-on-surface">{names.join(", ")}</Text>
    </Text>
  );
}

function Journal({ entries, words: w, locale }: { entries: ReturnType<typeof useDecisionEngine>["journal"]; words: DecisionWords; locale?: string }) {
  const [actor, setActor] = React.useState<ActorFilter>("all");
  const shown = entries
    .filter((e) => actor === "all" || e.actor === actor)
    .slice(-200)
    .reverse();
  return (
    <View className="gap-2">
      <View role="group" aria-label={w.actorFilter} className="flex-row flex-wrap gap-1">
        {ACTORS.map((a) => (
          <Button key={a} size="sm" variant={actor === a ? "secondary" : "ghost"} aria-selected={actor === a} onPress={() => setActor(a)}>
            <Text>{w.actors[a]}</Text>
          </Button>
        ))}
      </View>
      {shown.length ? (
        <View role="list" aria-label={w.journalLabel} className="gap-1.5">
          {shown.map((e) => {
            const d = describeEntry(e, locale);
            return (
              <View key={e.seq} role="listitem" className={cn("flex-row items-start gap-2", e.cause !== undefined && e.kind !== "event" ? "pl-4" : "")}>
                <Text className="text-caption tabular-nums text-on-surface-subtlest">{clock(e.at, locale)}</Text>
                <Badge tone={ACTOR_TONE[e.actor]}>
                  <Text>{w.actors[e.actor]}</Text>
                </Badge>
                <Text className={cn("min-w-0 flex-1 text-caption", d.tone ? TEXT_TONE[d.tone] : "text-on-surface")}>{d.text}</Text>
              </View>
            );
          })}
        </View>
      ) : (
        <Text variant="caption">{w.noJournal}</Text>
      )}
    </View>
  );
}

function Why({ engine, words: w, focus, onFocus, version }: { engine: DecisionEngine; words: DecisionWords; focus?: string; onFocus: (id: string) => void; version: number }) {
  const names = React.useMemo(() => explainable(engine.view()), [engine, version]);
  const current = focus && names.includes(focus) ? focus : names[0];
  const x = React.useMemo(() => (current ? engine.explain(current) : undefined), [engine, current, version]);
  return (
    <View className="gap-3">
      <View role="group" aria-label={w.pickDecision} className="flex-row flex-wrap gap-1">
        {names.map((n) => (
          <Button key={n} size="sm" variant={n === current ? "secondary" : "ghost"} aria-selected={n === current} onPress={() => onFocus(n)}>
            <Text>{n}</Text>
          </Button>
        ))}
      </View>
      {x ? <Tree x={x} words={w} depth={0} /> : null}
    </View>
  );
}

function Tree({ x, words: w, depth }: { x: Explanation; words: DecisionWords; depth: number }) {
  return (
    <View className={cn("gap-1.5", depth ? "border-l border-line pl-3 pt-1.5" : "")}>
      <View className="flex-row flex-wrap items-center gap-1.5">
        <Badge tone={KIND_TONE[x.kind]}>
          <Text>{w.kinds[x.kind]}</Text>
        </Badge>
        <Text className="text-label">{x.name}</Text>
        <Text className="text-on-surface-subtle">=</Text>
        <Text className="text-code">{formatValue(x.value, 80)}</Text>
        {x.repeated ? <Text className="text-caption text-on-surface-subtle">({w.repeated})</Text> : null}
      </View>
      {x.description ? <Text className="text-caption text-on-surface-subtle">{x.description}</Text> : null}
      {x.source ? <Text className="text-caption text-on-surface-subtle">← {x.source}</Text> : null}
      {x.expression ? <Text className="self-start text-code">{x.expression}</Text> : null}
      {x.context?.map((c) => (
        <Text key={c.name} className="text-caption text-on-surface">
          {c.name} <Text className="text-caption text-on-surface-subtle">= {c.expression} →</Text> {formatValue(c.value)}
        </Text>
      ))}
      {x.table ? <TableTrace t={x.table} words={w} /> : null}
      {x.warnings?.map((m, i) => (
        <Text key={i} className="text-caption text-on-surface-warning">
          {m}
        </Text>
      ))}
      {x.requires.map((r) => (
        <Tree key={r.name} x={r} words={w} depth={depth + 1} />
      ))}
    </View>
  );
}

export function TableTrace({ t, words: w }: { t: ExplainedTable; words: DecisionWords }) {
  const hits = new Set(t.hits);
  return (
    <View className="gap-1">
      <Text className="text-caption text-on-surface-subtle">
        {t.hitPolicy}
        {t.usedDefault ? ` · ${w.usedDefault}` : ""}
        {!t.hits.length && !t.usedDefault ? ` · ${w.noMatch}` : ""}
        {" · "}
        {t.inputs.map((i) => `${i.label ?? i.expression} = ${formatValue(i.value, 24)}`).join(", ")}
      </Text>
      <View className="overflow-hidden rounded-md border border-line">
        {t.rules.map((r, k) => (
          <View key={r.index} className={cn("gap-0.5 p-2", k ? "border-t border-line" : "", hits.has(r.index) ? "bg-brand-subtle" : "")}>
            <Text className="text-caption text-on-surface">
              {w.rule} {r.index + 1}
              {hits.has(r.index) ? ` · ✓ ${w.chosen}` : r.matched ? ` · ${w.matched}` : ""}
              {r.annotation ? ` · ${r.annotation}` : ""}
            </Text>
            <Text className="text-code">
              {r.when.map((c, i) => `${c} ${cellMark(r.entries[i] ?? null)}`).join("  ")} → {r.then.join(", ")}
            </Text>
          </View>
        ))}
      </View>
      {t.error ? <Text className="text-caption text-on-surface-negative">{t.error}</Text> : null}
    </View>
  );
}
