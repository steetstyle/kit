"use client";

// The decision inspector on web: the graph in columns, the journal of who did what, and why a value is what it is.
import type { DecisionEngine, ExplainedTable, Explanation } from "@kit/decisions";
import { Badge, Button, cn, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Tabs, TabsContent, TabsList, TabsTrigger, Text } from "@kit/ui";
import * as React from "react";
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
      <section aria-label={w.title} className={cn("rounded-lg border border-line bg-surface-1 p-4", className)}>
        <Text variant="caption">{w.empty}</Text>
      </section>
    );
  const why = (id: string) => {
    setFocus(id);
    setTab("why");
  };
  return (
    <section aria-label={w.title} className={cn("flex min-w-0 flex-col gap-3 rounded-lg border border-line bg-surface-1 p-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Text variant="h3">{w.title}</Text>
        <Badge appearance="outline">{w.revision(view.revision)}</Badge>
      </div>
      <Tabs value={tab} onValueChange={(v) => setTab(v as InspectorTab)}>
        <TabsList>
          {(["graph", "journal", "why"] as const).map((t) => (
            <TabsTrigger key={t} value={t}>
              {w.tabs[t]}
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
    </section>
  );
}

function Graph({ engine, words: w, onWhy, version }: { engine: DecisionEngine; words: DecisionWords; onWhy: (id: string) => void; version: number }) {
  const view = React.useMemo(() => engine.view(), [engine, version]);
  const active = new Set(view.active);
  const cols = columns(view);
  return (
    <div role="group" aria-label={w.graphLabel} className="flex items-start gap-2 overflow-x-auto pb-2">
      {cols.map((col, i) => (
        <React.Fragment key={i}>
          {i ? (
            <span aria-hidden className="self-center text-on-surface-subtlest">
              →
            </span>
          ) : null}
          <ul className="flex min-w-48 max-w-64 shrink-0 flex-col gap-2">
            {col.map((n) => {
              const l = links(view, n.id);
              const on = active.has(n.id);
              const value = n.kind === "rule" || n.kind === "function" ? undefined : view.values[n.id];
              return (
                <li key={n.id} className={cn("flex flex-col gap-1 rounded-md border p-2", on ? "border-line-brand bg-brand-subtle" : "border-line bg-surface-2")}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={KIND_TONE[n.kind]}>{w.kinds[n.kind]}</Badge>
                    {on ? <span className="text-caption text-on-surface">● {w.lastRun}</span> : null}
                  </div>
                  <span className="break-all text-label">{n.label}</span>
                  {value !== undefined ? <code className="break-all text-code">{formatValue(value)}</code> : null}
                  {n.detail ? <span className="break-words text-caption text-on-surface-subtle">{n.detail}</span> : null}
                  <Links label={w.needs} names={l.needs} />
                  <Links label={w.triggeredBy} names={l.triggeredBy} />
                  <Links label={w.sets} names={l.sets} />
                  <Links label={w.calls} names={l.calls} />
                  {n.kind === "decision" ? (
                    <Button size="sm" variant="ghost" className="self-start" onClick={() => onWhy(n.id)} aria-label={`${w.why}: ${n.label}`}>
                      {w.tabs.why}
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </React.Fragment>
      ))}
    </div>
  );
}

function Links({ label, names }: { label: string; names: string[] }) {
  if (!names.length) return null;
  return (
    <span className="text-caption text-on-surface-subtle">
      {label}: <span className="text-on-surface">{names.join(", ")}</span>
    </span>
  );
}

function Journal({ entries, words: w, locale }: { entries: ReturnType<typeof useDecisionEngine>["journal"]; words: DecisionWords; locale?: string }) {
  const [actor, setActor] = React.useState<ActorFilter>("all");
  const shown = entries
    .filter((e) => actor === "all" || e.actor === actor)
    .slice(-200)
    .reverse();
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label={w.actorFilter} className="flex flex-wrap gap-1">
        {ACTORS.map((a) => (
          <Button key={a} size="sm" variant={actor === a ? "secondary" : "ghost"} aria-pressed={actor === a} onClick={() => setActor(a)}>
            {w.actors[a]}
          </Button>
        ))}
      </div>
      {shown.length ? (
        <ol role="log" aria-label={w.journalLabel} className="flex max-h-96 flex-col gap-1 overflow-y-auto">
          {shown.map((e) => {
            const d = describeEntry(e, locale);
            return (
              <li key={e.seq} className={cn("flex items-start gap-2 text-caption", e.cause !== undefined && e.kind !== "event" ? "pl-4" : "")}>
                <span className="shrink-0 tabular-nums text-on-surface-subtlest">{clock(e.at, locale)}</span>
                <Badge tone={ACTOR_TONE[e.actor]} className="shrink-0">
                  {w.actors[e.actor]}
                </Badge>
                <span className={cn("min-w-0 break-words", d.tone ? TEXT_TONE[d.tone] : "text-on-surface")}>{d.text}</span>
              </li>
            );
          })}
        </ol>
      ) : (
        <Text variant="caption">{w.noJournal}</Text>
      )}
    </div>
  );
}

function Why({ engine, words: w, focus, onFocus, version }: { engine: DecisionEngine; words: DecisionWords; focus?: string; onFocus: (id: string) => void; version: number }) {
  const names = React.useMemo(() => explainable(engine.view()), [engine, version]);
  const current = focus && names.includes(focus) ? focus : names[0];
  const x = React.useMemo(() => (current ? engine.explain(current) : undefined), [engine, current, version]);
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label={w.pickDecision} className="flex flex-wrap gap-1">
        {names.map((n) => (
          <Button key={n} size="sm" variant={n === current ? "secondary" : "ghost"} aria-pressed={n === current} onClick={() => onFocus(n)}>
            {n}
          </Button>
        ))}
      </div>
      {x ? (
        <ul>
          <Tree x={x} words={w} depth={0} />
        </ul>
      ) : null}
    </div>
  );
}

function Tree({ x, words: w, depth }: { x: Explanation; words: DecisionWords; depth: number }) {
  return (
    <li className={cn("flex flex-col gap-1.5", depth ? "border-l border-line pl-3 pt-1.5" : "")}>
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone={KIND_TONE[x.kind]}>{w.kinds[x.kind]}</Badge>
        <span className="text-label">{x.name}</span>
        <span className="text-on-surface-subtle">=</span>
        <code className="break-all text-code">{formatValue(x.value, 80)}</code>
        {x.repeated ? <span className="text-caption text-on-surface-subtle">({w.repeated})</span> : null}
      </div>
      {x.description ? <span className="text-caption text-on-surface-subtle">{x.description}</span> : null}
      {x.source ? <span className="text-caption text-on-surface-subtle">← {x.source}</span> : null}
      {x.expression ? <code className="self-start break-all text-code">{x.expression}</code> : null}
      {x.context ? (
        <ul className="flex flex-col gap-0.5">
          {x.context.map((c) => (
            <li key={c.name} className="text-caption">
              <span className="text-on-surface">{c.name}</span> <span className="text-on-surface-subtle">= {c.expression} →</span> <code className="text-code">{formatValue(c.value)}</code>
            </li>
          ))}
        </ul>
      ) : null}
      {x.table ? <TableTrace t={x.table} words={w} /> : null}
      {x.warnings?.map((m, i) => (
        <span key={i} className="text-caption text-on-surface-warning">
          {m}
        </span>
      ))}
      {x.requires.length ? (
        <ul className="flex flex-col gap-1.5">
          {x.requires.map((r) => (
            <Tree key={r.name} x={r} words={w} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function TableTrace({ t, words: w }: { t: ExplainedTable; words: DecisionWords }) {
  const hits = new Set(t.hits);
  return (
    <div className="flex flex-col gap-1">
      <span className="text-caption text-on-surface-subtle">
        {t.hitPolicy}
        {t.usedDefault ? ` · ${w.usedDefault}` : ""}
        {!t.hits.length && !t.usedDefault ? ` · ${w.noMatch}` : ""}
      </span>
      <div className="rounded-md border border-line">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="whitespace-normal">{w.rule}</TableHead>
              {t.inputs.map((i) => (
                <TableHead key={i.expression} className="whitespace-normal">
                  {i.label ?? i.expression} <code className="text-code break-all">{formatValue(i.value, 24)}</code>
                </TableHead>
              ))}
              {t.outputs.map((o) => (
                <TableHead key={o} className="whitespace-normal">{o}</TableHead>
              ))}
              <TableHead className="whitespace-normal">
                <span className="sr-only">{w.matched}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {t.rules.map((r) => (
              <TableRow key={r.index} className={hits.has(r.index) ? "bg-brand-subtle" : undefined}>
                <TableCell className="whitespace-normal tabular-nums">{r.index + 1}</TableCell>
                {r.when.map((c, i) => (
                  <TableCell key={i} className="whitespace-normal">
                    <code className="text-code break-all">{c}</code> <span aria-hidden>{cellMark(r.entries[i] ?? null)}</span>
                  </TableCell>
                ))}
                {r.then.map((c, i) => (
                  <TableCell key={i} className="whitespace-normal">
                    <code className="text-code break-all">{c}</code>
                  </TableCell>
                ))}
                <TableCell className="whitespace-normal text-caption">{[hits.has(r.index) ? `✓ ${w.chosen}` : r.matched ? w.matched : "", r.annotation].filter(Boolean).join(" · ")}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {t.error ? <span className="text-caption text-on-surface-negative">{t.error}</span> : null}
    </div>
  );
}
