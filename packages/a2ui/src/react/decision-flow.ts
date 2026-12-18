// The decision flow: one picture of how a surface decides, shared by web and native. Rows run top to bottom in the
// order things happen: what the user touches, the rules events start, the inputs, the decisions (one row per
// dependency layer), what changes on screen, and the app functions the rules call. The journal is grouped into
// steps, one per thing someone did (the user moved a slider, the agent patched the graph), each with the path it
// took through the rows, so a step can be followed by looking.
//
// Design sources: overview first, then filter and details on demand (Shneiderman, 1996); execution highlighting of
// the path a run took (LabVIEW, n8n); "who sent what to whom" sequences (Stately inspector); a graph linked to a
// timeline of spans (Langfuse trace view); a state diff per action (Redux DevTools); DMN decision requirements
// diagrams, where information requirements point to the decision that uses them.
import { matchesEvent, type Actor, type DecisionEngine, type DecisionGraph, type Effect, type ExplainedTable, type JournalEntry, type LiveView } from "@kit/decisions";
import * as React from "react";
import { componentState, surfaceLinks, type ComponentLink, type ComponentState } from "../core/decision-links.ts";
import type { MessageProcessor } from "../core/processor.ts";

export type FlowRowKind = "touch" | "rules" | "inputs" | "decisions" | "screen" | "app";
export type FlowNodeKind = "component" | "input" | "decision" | "rule" | "machine" | "function";

export interface FlowNode {
  id: string;
  kind: FlowNodeKind;
  row: FlowRowKind;
  /** The name in the graph (or a component's label). */
  label: string;
  /** What a person calls it: the description when there is a short one, else the label. */
  title: string;
  description?: string;
  /** Why it has its value now, in words: the table row that matched, the sum with today's numbers. */
  reason?: string;
  /** Table: the rows that would have come first and the condition that kept each out ("Ara toplam ≥ 750 olmalı; şu an 720"). */
  whyNot?: { rule: string; because: string }[];
  /** Where it sits across its row, 0 (left) to 1 (right): under the nodes it comes from. */
  x?: number;
  value?: unknown;
  /** Input: the data path it reads. */
  source?: string;
  /** Input: written by a component or a rule, so a person can change it (only these are offered as "what would change it"). */
  actionable?: boolean;
  /** Input: the values it can take, from the Slider that writes it or its `allowed` range ("[0..1500]", every 50). */
  range?: { min?: number; max?: number; step?: number };
  /** Decision: its FEEL expression, or a table with the rows that match now. */
  expression?: string;
  table?: ExplainedTable;
  /** Rule: what starts it and what it does, as short lines. */
  on?: string[];
  does?: string[];
  /** Component: its type, how it looks now and what it reads and writes. */
  component?: { type: string; state: ComponentState; link: ComponentLink };
}

export type FlowEdgeKind = "writes" | "feeds" | "emits" | "requires" | "reads" | "sets" | "triggers" | "calls" | "shows";
export interface FlowEdge {
  id: string;
  from: string;
  to: string;
  kind: FlowEdgeKind;
  label?: string;
}

export interface FlowRow {
  id: string;
  kind: FlowRowKind;
  title: string;
  nodes: FlowNode[];
}

export interface FlowChange {
  name: string;
  from: unknown;
  to: unknown;
}

/** One link of a step's chain: a node and what happened to it. */
export interface FlowLink {
  node: string;
  note?: string;
  tone?: "negative" | "positive" | "warning";
}

export interface FlowStep {
  /** seq of the journal entry that started it. */
  id: number;
  actor: Actor;
  at: number;
  title: string;
  tone?: "negative" | "positive" | "warning";
  /** In the order it happened: trigger, rules, inputs, decisions, screen, functions. */
  chain: FlowLink[];
  changes: FlowChange[];
  problems: string[];
  /** Node and edge ids to highlight. */
  nodes: string[];
  edges: string[];
  entries: JournalEntry[];
}

export interface FlowModel {
  revision: number;
  rows: FlowRow[];
  nodes: Map<string, FlowNode>;
  edges: FlowEdge[];
  /** Oldest first. */
  steps: FlowStep[];
}

/* ── Words ── */

export interface FlowWords {
  title: string;
  rows: Record<FlowRowKind, string>;
  kind: Record<FlowNodeKind, string>;
  decisionRow: (n: number) => string;
  actor: Record<Actor, string>;
  steps: string;
  stepsLabel: string;
  noSteps: string;
  latest: string;
  previous: string;
  next: string;
  canvas: string;
  details: string;
  close: string;
  now: string;
  visible: string;
  hidden: string;
  yes: string;
  no: string;
  empty: string;
  chosen: string;
  noMatch: string;
  usedDefault: string;
  path: string;
  onEvent: string;
  edge: Record<FlowEdgeKind, string>;
  built: (n: number) => string;
  patched: (rev: number, parts: string) => string;
  rejected: string;
  edited: (label: string) => string;
  editedInput: (name: string) => string;
  pressed: (label: string, event: string) => string;
  sent: (event: string) => string;
  asked: (name: string) => string;
  inspected: string;
  evaluated: (name: string) => string;
  timer: (event: string) => string;
  callStatus: Record<string, string>;
  shown: string;
  hiddenNow: string;
  ranRule: string;
  emptyGraph: string;
  modes: { now: string; steps: string };
  modeLabel: string;
  otherwise: string;
  summary: string;
  summaryHint: string;
  row: (n: number) => string;
  from: (what: string) => string;
  pathHint: string;
  clearFocus: string;
  comesFrom: string;
  affects: string;
  whyNot: string;
  tableRows: string;
  /** The disclosure that opens a table's rows: "Tablonun bütün satırları (3)". */
  showRows: (count: number) => string;
  /** What the tree's lines and keys mean, next to the tree rather than in a separate legend. */
  key: { title: string; flows: string; reads: string; lit: string; keys: string };
  any: string;
  policy: (p: string) => string;
  shouldBe: (label: string, test: string, now: string) => string;
  /** How far a number is from a threshold: "330 eksik", "30 fazla". */
  gap: (amount: string, side: "short" | "over") => string;
  /** A number and every one beyond it: "750 ya da üstü". */
  orBeyond: (value: string, dir: "up" | "down") => string;
  /** The values an input can take: "Alabileceği değerler: 0–1.500, adım 50". */
  canTake: (min: string, max: string, step?: string) => string;
  or: string;
  and: string;
  decidedBy: (titles: string) => string;
  whatIf: string;
  whatIfHint: string;
  tryValue: string;
  valueLabel: (title: string) => string;
  stopTrying: string;
  ifWere: (title: string, value: string) => string;
  noChange: string;
  wouldBe: string;
  wouldShow: string;
  wouldHide: string;
  wouldChange: string;
  otherwiseIf: string;
  pathOnly: string;
  wholeTree: string;
  density: { full: string; compact: string };
  densityLabel: string;
}

const TR: FlowWords = {
  title: "Karar akışı",
  rows: { touch: "Ekranda dokunulan", rules: "Olay → kural", inputs: "Girdiler", decisions: "Kararlar", screen: "Ekranda sonuç", app: "Uygulamaya yaptırılan" },
  kind: { component: "Bileşen", input: "Girdi", decision: "Karar", rule: "Kural", machine: "Durum makinesi", function: "Uygulama fonksiyonu" },
  decisionRow: (n) => `Kararlar · ${n}. katman`,
  actor: { agent: "Ajan", user: "Kullanıcı", app: "Uygulama", engine: "Motor" },
  steps: "Adımlar",
  stepsLabel: "Karar motorunda olan adımlar",
  noSteps: "Henüz bir şey olmadı.",
  latest: "Son adım",
  previous: "Önceki adım",
  next: "Sonraki adım",
  canvas: "Karar ağacı",
  details: "Ayrıntı",
  close: "Kapat",
  now: "şimdi",
  visible: "görünüyor",
  hidden: "gizli",
  yes: "evet",
  no: "hayır",
  empty: "boş",
  chosen: "seçildi",
  noMatch: "eşleşen satır yok",
  usedDefault: "varsayılan kullanıldı",
  path: "Yol",
  onEvent: "olay",
  edge: { writes: "yazar", feeds: "verir", emits: "olay gönderir", requires: "kullanır", reads: "okur", sets: "değiştirir", triggers: "değişince başlatır", calls: "çağırır", shows: "gösterir" },
  built: (n) => `karar grafını kurdu (${n} parça)`,
  patched: (rev, parts) => `grafı değiştirdi → revizyon ${rev}${parts ? `: ${parts}` : ""}`,
  rejected: "grafı değiştirmek istedi, reddedildi",
  edited: (label) => `“${label}” değerini değiştirdi`,
  editedInput: (name) => `${name} değerini değiştirdi`,
  pressed: (label, event) => `“${label}” düğmesine bastı → ${event}`,
  sent: (event) => `${event} olayını gönderdi`,
  asked: (name) => `sordu: ${name} neden bu değerde?`,
  inspected: "grafı okudu",
  evaluated: (name) => `denedi: ${name}`,
  timer: (event) => `zamanlanmış olay: ${event}`,
  callStatus: { started: "başladı", queued: "sırada", dropped: "atlandı", done: "bitti", error: "hata", timeout: "zaman aşımı", cancelled: "iptal", stale: "geç geldi" },
  shown: "göründü",
  hiddenNow: "gizlendi",
  ranRule: "çalıştı",
  emptyGraph: "Bu yüzeyde karar grafı yok.",
  modes: { now: "Şu anki durum", steps: "Adım adım" },
  modeLabel: "Görünüm",
  otherwise: "diğer durumlar",
  summary: "Şu anki karar",
  summaryHint: "Ekrandaki değerlerle, yukarıdan aşağı. Bir satıra dokunun: neden bu değerde ve neyi etkiliyor, ağaçta yol olarak görünür.",
  row: (n) => `${n}. satır`,
  from: (what) => `“${what}” alanından`,
  pathHint: "Seçili düğümün yolu: nereden geliyor, neyi etkiliyor.",
  clearFocus: "Seçimi kaldır",
  comesFrom: "Nereden geliyor",
  affects: "Neyi etkiliyor",
  whyNot: "Neden öteki satırlar değil",
  tableRows: "Tablonun satırları",
  showRows: (count) => `Tablonun bütün satırları (${count})`,
  key: { title: "Nasıl okunur", flows: "değer akar", reads: "kural okur", lit: "seçilen yol", keys: "Klavyede oklar kartlar arasında gezer, Enter seçer, Esc kapatır." },
  any: "her değer",
  policy: (p) => ({ FIRST: "ilk uyan satır kazanır", UNIQUE: "yalnız bir satır uymalı", ANY: "uyan satırlar aynı sonucu vermeli", PRIORITY: "önceliği yüksek sonuç kazanır", COLLECT: "uyan bütün satırlar toplanır", "RULE ORDER": "uyan satırlar sırayla", "OUTPUT ORDER": "uyan satırlar sonuç sırasıyla" })[p] ?? p,
  shouldBe: (label, test, now) => `${label} ${test} olmalı; şu an ${now}`,
  gap: (amount, side) => `${amount} ${side === "short" ? "eksik" : "fazla"}`,
  orBeyond: (value, dir) => `${value} ya da ${dir === "up" ? "üstü" : "altı"}`,
  canTake: (min, max, step) => `Alabileceği değerler: ${min}–${max}${step ? `, adım ${step}` : ""}`,
  or: "ya da",
  and: "ve",
  decidedBy: (titles) => `${titles} kararından`,
  whatIf: "Ya şöyle olsaydı?",
  whatIfHint: "Ekranı değiştirmeden dener; hangi kararların değişeceği ağaçta görünür.",
  tryValue: "Dene",
  valueLabel: (title) => `${title} için denenecek değer`,
  stopTrying: "Denemeyi bitir",
  ifWere: (title, value) => `${title} ${value} olsaydı`,
  noChange: "Hiçbir karar değişmezdi.",
  wouldBe: "olsaydı",
  wouldShow: "görünürdü",
  wouldHide: "gizlenirdi",
  wouldChange: "değişirdi",
  otherwiseIf: "Ne değişseydi farklı olurdu",
  pathOnly: "Yalnızca bu yolu göster",
  wholeTree: "Bütün ağacı göster",
  density: { full: "Ayrıntılı", compact: "Kısa" },
  densityLabel: "Kart ayrıntısı",
};

const EN: FlowWords = {
  title: "Decision flow",
  rows: { touch: "Touched on screen", rules: "Event → rule", inputs: "Inputs", decisions: "Decisions", screen: "On screen", app: "Asked of the app" },
  kind: { component: "Component", input: "Input", decision: "Decision", rule: "Rule", machine: "State machine", function: "App function" },
  decisionRow: (n) => `Decisions · layer ${n}`,
  actor: { agent: "Agent", user: "User", app: "App", engine: "Engine" },
  steps: "Steps",
  stepsLabel: "Steps in the decision engine",
  noSteps: "Nothing has happened yet.",
  latest: "Latest step",
  previous: "Previous step",
  next: "Next step",
  canvas: "Decision tree",
  details: "Details",
  close: "Close",
  now: "now",
  visible: "visible",
  hidden: "hidden",
  yes: "yes",
  no: "no",
  empty: "empty",
  chosen: "chosen",
  noMatch: "no row matched",
  usedDefault: "default used",
  path: "Path",
  onEvent: "event",
  edge: { writes: "writes", feeds: "feeds", emits: "sends", requires: "uses", reads: "reads", sets: "changes", triggers: "starts on change", calls: "calls", shows: "shows" },
  built: (n) => `built the decision graph (${n} parts)`,
  patched: (rev, parts) => `changed the graph → revision ${rev}${parts ? `: ${parts}` : ""}`,
  rejected: "tried to change the graph; rejected",
  edited: (label) => `changed “${label}”`,
  editedInput: (name) => `changed ${name}`,
  pressed: (label, event) => `pressed “${label}” → ${event}`,
  sent: (event) => `sent the event ${event}`,
  asked: (name) => `asked why ${name} has its value`,
  inspected: "read the graph",
  evaluated: (name) => `tried ${name}`,
  timer: (event) => `scheduled event: ${event}`,
  callStatus: { started: "started", queued: "queued", dropped: "dropped", done: "done", error: "error", timeout: "timed out", cancelled: "cancelled", stale: "late" },
  shown: "shown",
  hiddenNow: "hidden",
  ranRule: "ran",
  emptyGraph: "This surface has no decision graph.",
  modes: { now: "Right now", steps: "Step by step" },
  modeLabel: "View",
  otherwise: "everything else",
  summary: "The decision right now",
  summaryHint: "With the values on screen, top to bottom. Pick a line: why it has its value and what it affects light up as a path in the tree.",
  row: (n) => `row ${n}`,
  from: (what) => `from “${what}”`,
  pathHint: "The chosen node's path: where it comes from and what it affects.",
  clearFocus: "Clear selection",
  comesFrom: "Comes from",
  affects: "Affects",
  whyNot: "Why not the other rows",
  tableRows: "The table's rows",
  showRows: (count) => `All rows of the table (${count})`,
  key: { title: "How to read it", flows: "a value flows", reads: "a rule reads", lit: "the chosen path", keys: "On a keyboard the arrows move between cards, Enter picks, Esc closes." },
  any: "any value",
  policy: (p) => ({ FIRST: "the first matching row wins", UNIQUE: "only one row may match", ANY: "matching rows must agree", PRIORITY: "the highest-priority result wins", COLLECT: "every matching row is collected", "RULE ORDER": "matching rows in order", "OUTPUT ORDER": "matching rows by output order" })[p] ?? p,
  shouldBe: (label, test, now) => `${label} should be ${test}; it is ${now}`,
  gap: (amount, side) => `${amount} ${side === "short" ? "short" : "over"}`,
  orBeyond: (value, dir) => `${value} or ${dir === "up" ? "more" : "less"}`,
  canTake: (min, max, step) => `Can take ${min}–${max}${step ? `, in steps of ${step}` : ""}`,
  or: "or",
  and: "and",
  decidedBy: (titles) => `from ${titles}`,
  whatIf: "What if?",
  whatIfHint: "Tries a value without changing the screen; the decisions that would change light up in the tree.",
  tryValue: "Try",
  valueLabel: (title) => `Value to try for ${title}`,
  stopTrying: "Stop trying",
  ifWere: (title, value) => `If ${title} were ${value}`,
  noChange: "No decision would change.",
  wouldBe: "what if",
  wouldShow: "would show",
  wouldHide: "would hide",
  wouldChange: "would change",
  otherwiseIf: "What would change it",
  pathOnly: "Show only this path",
  wholeTree: "Show the whole tree",
  density: { full: "Detailed", compact: "Short" },
  densityLabel: "Card detail",
};

export const flowWords = (locale?: string): FlowWords => (locale?.toLowerCase().startsWith("tr") ? TR : EN);

/** A value for people: numbers in the locale, yes/no, quoted text; long values cut. */
export function showValue(v: unknown, locale?: string, max = 40): string {
  const w = flowWords(locale);
  if (v === undefined) return "—";
  if (v === null || v === "") return w.empty;
  if (typeof v === "number") return v.toLocaleString(locale, { maximumFractionDigits: 2 });
  if (typeof v === "boolean") return v ? w.yes : w.no;
  const s = typeof v === "string" ? `“${v}”` : JSON.stringify(v);
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

const change = (from: unknown, to: unknown, locale?: string) => (from === undefined ? showValue(to, locale) : `${showValue(from, locale)} → ${showValue(to, locale)}`);

/* ── Building ── */

/** A description short enough to name a card ("Kupon indirimi (₺)"); longer ones stay in the details. */
const titleOf = (label: string, description?: string) => (description && description.length <= 32 ? description : label);

const NAME = /"(?:[^"\\]|\\.)*"|[A-Za-zÇĞİÖŞÜçğıöşü_][\wÇĞİÖŞÜçğıöşü]*/g;
/** An expression with today's values in place of its names: "tutar - indirim" → "420 - 0". */
export function withValues(expression: string, values: Record<string, unknown>, locale?: string): string {
  // true and false stay as written, so "kurumsal = true" reads "true = true", not "evet = true".
  return expression.replace(NAME, (m) => (m.startsWith('"') || !Object.hasOwn(values, m) ? m : typeof values[m] === "boolean" ? String(values[m]) : showValue(values[m], locale, 24)));
}

function addReasons(nodes: Map<string, FlowNode>, edges: FlowEdge[], values: Record<string, unknown>, w: FlowWords, locale?: string) {
  const cut = (s: string, max = 110) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);
  for (const n of nodes.values()) {
    if (n.kind === "input") {
      const by = edges.filter((e) => e.to === n.id && e.kind === "writes").map((e) => nodes.get(e.from)!.title);
      const set = edges.filter((e) => e.to === n.id && e.kind === "sets").map((e) => nodes.get(e.from)!.title);
      n.reason = [...by.map(w.from), ...set.map((r) => `${w.kind.rule}: ${r}`)].join(" · ") || (n.source ? `← ${n.source}` : undefined);
    } else if (n.kind === "decision" && n.table) {
      const t = n.table;
      const seen = t.inputs.map((i) => `${i.label ?? i.expression} ${showValue(i.value, locale, 20)}`).join(", ");
      const hit = t.hits.map((h) => {
        const r = t.rules.find((x) => x.index === h);
        const note = r?.annotation ?? (r?.when.every((c) => c.trim() === "-") ? w.otherwise : undefined);
        return `${w.row(h + 1)}${note ? `: ${note}` : ""}`;
      });
      n.reason = cut(`${seen} → ${hit.length ? hit.join("; ") : t.usedDefault ? w.usedDefault : w.noMatch}`);
      n.whyNot = whyNotRows(t, w, locale);
    } else if (n.kind === "decision" && n.expression) {
      // As Excel's Evaluate Formula: the expression, then with today's values, then the result.
      const filled = withValues(n.expression, values, locale);
      const result = typeof n.value === "number" ? ` = ${showValue(n.value, locale)}` : typeof n.value === "boolean" ? ` → ${showValue(n.value, locale)}` : "";
      n.reason = cut(filled === n.expression ? `${filled}${result}` : `${n.expression} → ${filled}${result}`);
    } else if (n.kind === "rule" && n.on?.length) n.reason = `${w.onEvent}: ${n.on.join(", ")}`;
    else if (n.kind === "component" && n.row === "screen") {
      // What a person asks of the screen: why is this hidden, where does this number come from.
      const from = edges.filter((e) => e.to === n.id && (e.kind === "shows" || e.kind === "reads")).map((e) => nodes.get(e.from)!);
      if (n.component?.state.kind === "show" && from.length === 1) n.reason = `${from[0].title}: ${showValue(from[0].value, locale)} → ${n.component.state.visible ? w.visible : w.hidden}`;
      else if (from.length && !(from.length === 1 && from[0].title === n.title)) n.reason = w.decidedBy(from.map((d) => `“${d.title}”`).join(", "));
    }
  }
}

/** A FEEL unary test in words: `"ist", "izm"` → “ist” ya da “izm”, `>= 750` → ≥ 750. */
export function testWords(test: string, w: FlowWords): string {
  const parts = test.match(/"(?:[^"\\]|\\.)*"|[^,]+/g)?.map((p) => p.trim()).filter(Boolean) ?? [test];
  return parts
    .map((p) => (p.startsWith('"') ? `“${p.slice(1, -1)}”` : p.replace(/^>=\s*/, "≥ ").replace(/^<=\s*/, "≤ ")))
    .join(` ${w.or} `);
}

/**
 * Contrastive answers ("why this row, not that one"): the rows above the one that won, each with the condition that
 * kept it out. Only conditions that failed are named; a row is skipped when nothing is known to have failed.
 */
function whyNotRows(t: ExplainedTable, w: FlowWords, locale?: string): { rule: string; because: string }[] | undefined {
  const first = t.hits.length ? Math.min(...t.hits) : Infinity;
  const out: { rule: string; because: string }[] = [];
  for (const r of t.rules) {
    if (r.matched || r.index > first) continue;
    const failed = r.entries.flatMap((ok, i) => {
      if (ok !== false) return [];
      const now = t.inputs[i].value;
      const gap = gapTo(r.when[i], now);
      const said = w.shouldBe(t.inputs[i].label ?? t.inputs[i].expression, testWords(r.when[i], w), showValue(now, locale, 24));
      return [gap ? `${said} (${w.gap(showValue(gap.amount, locale), gap.side)})` : said];
    });
    if (failed.length) out.push({ rule: r.annotation ?? w.row(r.index + 1), because: failed.join(` ${w.and} `) });
    if (out.length === 3) break;
  }
  return out.length ? out : undefined;
}

/* ── What if ── */

/** Evaluates decisions with some inputs replaced; nothing changes (the engine's evaluate). */
export type WhatIfEvaluate = (names: string[], inputs: Record<string, unknown>) => Record<string, unknown>;

export interface WhatIfResult {
  input: string;
  value: unknown;
  /** Decisions that would change, and the screen components that read them. */
  changes: { node: string; from?: unknown; to?: unknown; note: string }[];
  nodes: Set<string>;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** What would change if an input had another value, as the tree would show it. */
export function whatIf(flow: FlowModel, evaluate: WhatIfEvaluate, input: string, value: unknown, w: FlowWords, locale?: string): WhatIfResult {
  const decisions = [...flow.nodes.values()].filter((n) => n.kind === "decision");
  let next: Record<string, unknown> = {};
  try {
    next = evaluate(
      decisions.map((d) => d.id),
      { [input]: value },
    );
  } catch {
    // A value the input refuses (type, allowed values) changes nothing.
  }
  const changes: WhatIfResult["changes"] = [];
  const nodes = new Set([input]);
  const changed = new Map<string, unknown>();
  for (const d of decisions) {
    if (!(d.id in next) || same(next[d.id], d.value)) continue;
    changed.set(d.id, next[d.id]);
    nodes.add(d.id);
    changes.push({ node: d.id, from: d.value, to: next[d.id], note: `${showValue(d.value, locale, 48)} → ${showValue(next[d.id], locale, 48)}` });
  }
  for (const e of flow.edges) {
    if (!changed.has(e.from) || (e.kind !== "shows" && e.kind !== "reads")) continue;
    const c = flow.nodes.get(e.to);
    if (!c?.component || c.row !== "screen" || nodes.has(c.id)) continue;
    nodes.add(c.id);
    const visible = c.component.state.kind === "show" ? changed.get(e.from) === true : undefined;
    changes.push({ node: c.id, note: visible === undefined ? w.wouldChange : visible ? w.wouldShow : w.wouldHide });
  }
  return { input, value, changes, nodes };
}

/**
 * Values worth trying for an input, read from the decision tables that test it ("HOSGELDIN", 750, "ist"), plus the
 * other boolean. A person sees at once which values make a difference.
 */
/** A counterfactual as one sentence: "Sepet tutarı (₺) 750 ya da üstü olsaydı → 0", and the decisions on the way. */
export function counterfactualWords(flow: FlowModel, c: Counterfactual, w: FlowWords, locale?: string): { sentence: string; via?: string } {
  const title = (id: string) => flow.nodes.get(id)?.title ?? id;
  const value = showValue(c.value, locale, 24);
  const sentence = `${w.ifWere(title(c.input), c.beyond ? w.orBeyond(value, c.beyond) : value)} → ${showValue(c.to, locale, 40)}`;
  const via = c.via.map((v) => `${title(v.node)} ${showValue(v.from, locale, 24)} → ${showValue(v.to, locale, 24)}`).join(" · ");
  return via ? { sentence, via } : { sentence };
}

/** What an input can take, in words, when it has a range. */
export function rangeWords(n: FlowNode, w: FlowWords, locale?: string): string | undefined {
  const r = n.range;
  if (!r || r.min === undefined || r.max === undefined) return undefined;
  return w.canTake(showValue(r.min, locale), showValue(r.max, locale), r.step && r.step !== 1 ? showValue(r.step, locale) : undefined);
}

/* ── Thresholds, goal seeking and the nearest change ── */

/** A numeric test on a name: from a table cell (">= 750", "[100..200]") or an expression ("kargo = 0"). */
export interface Threshold {
  op: ">=" | ">" | "<=" | "<" | "=";
  at: number;
  /** As a person reads it: "≥ 750". */
  test: string;
}

const NUM = String.raw`-?\d+(?:\.\d+)?`;

/** The numeric tests in one table cell. Ranges give both ends; quoted text and negations give none. */
export function thresholdsIn(test: string): Threshold[] {
  const out: Threshold[] = [];
  const parts = test.match(/"(?:[^"\\]|\\.)*"|[^,]+/g)?.map((p) => p.trim()) ?? [];
  for (const p of parts) {
    if (!p || p === "-" || p.startsWith('"') || p.startsWith("not")) continue;
    const cmp = new RegExp(`^(>=|<=|>|<|=)?\\s*(${NUM})$`).exec(p);
    if (cmp) {
      const op = (cmp[1] ?? "=") as Threshold["op"];
      out.push({ op, at: Number(cmp[2]), test: `${op === ">=" ? "≥" : op === "<=" ? "≤" : op} ${cmp[2]}` });
      continue;
    }
    // kit-allow: a FEEL range pattern, not a class
    const range = new RegExp(`^([\\[(\\]])\\s*(${NUM})\\s*\\.\\.\\s*(${NUM})\\s*([\\])\\[])$`).exec(p);
    if (range) {
      // FEEL: a bracket that faces the number includes it; "(" and an outward bracket leave it out.
      const fromIn = !"(]".includes(range[1]);
      const toIn = !")[".includes(range[4]);
      out.push({ op: fromIn ? ">=" : ">", at: Number(range[2]), test: `${fromIn ? "≥" : ">"} ${range[2]}` });
      out.push({ op: toIn ? "<=" : "<", at: Number(range[3]), test: `${toIn ? "≤" : "<"} ${range[3]}` });
    }
  }
  return out;
}

const passes = (v: unknown, t: Threshold) =>
  typeof v === "number" && (t.op === ">=" ? v >= t.at : t.op === ">" ? v > t.at : t.op === "<=" ? v <= t.at : t.op === "<" ? v < t.at : v === t.at);

/** How far a number is from passing a one-sided test: ">= 750" at 420 is 330 short. */
function gapTo(test: string | undefined, now: unknown): { amount: number; side: "short" | "over" } | undefined {
  const ts = thresholdsIn(test ?? "");
  if (ts.length !== 1 || typeof now !== "number" || passes(now, ts[0])) return undefined;
  const t = ts[0];
  if (t.op === ">=" || t.op === ">") return { amount: round(t.at - now), side: "short" };
  if (t.op === "<=" || t.op === "<") return { amount: round(now - t.at), side: "over" };
  return undefined;
}

const round = (n: number) => Math.round(n * 1e6) / 1e6;
const decimalsOf = (n: number) => (Number.isInteger(n) ? 0 : (String(n).split(".")[1]?.length ?? 0));

/** Every numeric test on each name, from the tables that read it and the expressions that compare it. */
function thresholdsByName(flow: FlowModel): Map<string, Threshold[]> {
  const out = new Map<string, Threshold[]>();
  const add = (name: string, t: Threshold) => {
    const list = out.get(name) ?? [];
    if (!list.some((x) => x.op === t.op && x.at === t.at)) list.push(t);
    out.set(name, list);
  };
  for (const d of flow.nodes.values()) {
    d.table?.inputs.forEach((i, k) => {
      const name = i.expression.trim();
      if (!flow.nodes.has(name)) return;
      for (const r of d.table!.rules) for (const t of thresholdsIn(r.when[k] ?? "-")) add(name, t);
    });
    if (d.expression)
      for (const m of d.expression.matchAll(new RegExp(`\\b([A-Za-z_]\\w*)\\s*(>=|<=|>|<|=)\\s*(${NUM})`, "g")))
        if (flow.nodes.has(m[1])) for (const t of thresholdsIn(`${m[2]} ${m[3]}`)) add(m[1], t);
  }
  return out;
}

/** The decisions an input reaches, following values down (not the rules that only read them). */
function downstream(flow: FlowModel, id: string): Set<string> {
  const seen = new Set<string>();
  const todo = [id];
  while (todo.length) {
    const at = todo.pop()!;
    for (const e of flow.edges)
      if (e.from === at && flow.nodes.get(e.to)?.kind === "decision" && !seen.has(e.to)) {
        seen.add(e.to);
        todo.push(e.to);
      }
  }
  return seen;
}

/**
 * Goal seek on one number: the value nearest to `x0` for which `flips` becomes true, as Excel's Goal Seek moves one
 * input until a formula reaches a value. It walks out both ways in doubling steps, then halves the gap, and lands
 * on a value the input can take (a Slider's step, the input's range).
 */
export function seek(x0: number, flips: (x: number) => boolean, range: FlowNode["range"] = {}): number | undefined {
  const lo = range.min ?? -Infinity;
  const hi = range.max ?? Infinity;
  const unit = range.step ?? 10 ** -decimalsOf(x0);
  const base = range.step && range.min !== undefined ? range.min : 0;
  const snap = (x: number, up: boolean) => round(base + (up ? Math.ceil : Math.floor)(round((x - base) / unit)) * unit);
  const test = (x: number) => {
    try {
      return flips(x);
    } catch {
      return false;
    }
  };
  const found: number[] = [];
  for (const dir of [1, -1]) {
    let prev = x0;
    const first = Math.max(unit, Math.abs(x0) * 0.05 || 1);
    for (let k = 0; k < 30; k++) {
      const x = Math.min(hi, Math.max(lo, x0 + dir * first * 2 ** k));
      if (x === prev) break;
      if (test(x)) {
        let a = prev;
        let b = x;
        for (let i = 0; i < 80 && Math.abs(b - a) > unit / 1024; i++) {
          const m = (a + b) / 2;
          if (test(m)) b = m;
          else a = m;
        }
        // The edge lies between a and b; take the value the input can hold nearest to where it started.
        const v = [snap(b, false), snap(b, true)]
          .filter((g, i, all) => all.indexOf(g) === i && g >= lo && g <= hi && g !== x0)
          .sort((p, q) => Math.abs(p - x0) - Math.abs(q - x0))
          .find(test);
        if (v !== undefined && v !== x0) found.push(v);
        break;
      }
      prev = x;
    }
  }
  return found.sort((a, b) => Math.abs(a - x0) - Math.abs(b - x0))[0];
}

/** A value worth trying for an input, and the test it reaches when that test is on a decision further down. */
export interface Suggestion {
  value: unknown;
  /** Found through a decision: "Ara toplam ≥ 750" for a basket amount. */
  via?: { node: string; test: string };
}

/**
 * Values worth trying for an input: what the tables test it against (“HOSGELDIN”, ≥ 200), the other side of a
 * switch, and, with `evaluate`, the amount that takes a decision further down across one of its thresholds
 * (the basket amount that makes Ara toplam reach 750), found by goal seeking through the graph.
 */
export function suggestionsFor(flow: FlowModel, input: string, evaluate?: WhatIfEvaluate): Suggestion[] {
  const node = flow.nodes.get(input);
  if (!node || node.kind !== "input") return [];
  if (typeof node.value === "boolean") return [{ value: !node.value }];
  const out: Suggestion[] = [];
  const add = (s: Suggestion) => {
    if (!same(s.value, node.value) && !out.some((o) => same(o.value, s.value))) out.push(s);
  };
  const tests = thresholdsByName(flow);
  if (evaluate && typeof node.value === "number") {
    const x0 = node.value;
    const found: Suggestion[] = [];
    for (const name of downstream(flow, input)) {
      const now = flow.nodes.get(name)?.value;
      for (const t of tests.get(name) ?? []) {
        const x = seek(x0, (v) => passes(evaluate([name], { [input]: v })[name], t) !== passes(now, t), node.range);
        if (x !== undefined) found.push({ value: x, via: { node: name, test: t.test } });
      }
    }
    for (const s of found.sort((a, b) => Math.abs((a.value as number) - x0) - Math.abs((b.value as number) - x0))) add(s);
  }
  for (const d of flow.nodes.values()) {
    const t = d.table;
    if (!t) continue;
    t.inputs.forEach((i, k) => {
      if (i.expression.trim() !== input) return;
      for (const r of t.rules) {
        const test = r.when[k]?.trim() ?? "-";
        for (const m of test.matchAll(/"((?:[^"\\]|\\.)*)"/g)) add({ value: m[1] });
        if (!test.includes('"')) for (const th of thresholdsIn(test)) add({ value: th.at });
      }
    });
  }
  return out.slice(0, 6);
}

/** One change of one input that would give a decision another value, and what it changes on the way there. */
export interface Counterfactual {
  input: string;
  value: unknown;
  to: unknown;
  /** The decisions between the input and this one that would change too: Ara toplam 420 → 750. */
  via: { node: string; from: unknown; to: unknown }[];
  /** The same result holds for every value beyond this one ("750 ya da üstü"). */
  beyond?: "up" | "down";
}

/**
 * The nearest change that gives a decision another value, one input at a time and one per input, so the list is
 * short and varied (closest possible world; a diverse set). Only inputs a person can change are offered, only
 * values they can enter (a Slider's range and step), and the change is followed through the graph, so a basket
 * amount is found through the subtotal it feeds.
 */
export function counterfactuals(flow: FlowModel, evaluate: WhatIfEvaluate, id: string, max = 3): Counterfactual[] {
  const node = flow.nodes.get(id);
  if (!node || node.kind !== "decision") return [];
  const up = pathThrough(flow, id).nodes;
  const value = (input: string, v: unknown) => {
    try {
      return { ok: true, to: evaluate([id], { [input]: v })[id] };
    } catch {
      return { ok: false, to: undefined };
    }
  };
  const out: Counterfactual[] = [];
  for (const n of flow.nodes.values()) {
    if (n.kind !== "input" || !up.has(n.id) || n.actionable === false) continue;
    let hit: { value: unknown; to: unknown } | undefined;
    if (typeof n.value === "number") {
      // A number that moves the decision with every step (a sum) has no threshold to find.
      const unit = n.range?.step ?? 10 ** -decimalsOf(n.value);
      const steady = [n.value + unit, n.value - unit].every((x) => (n.range?.min ?? -Infinity) > x || (n.range?.max ?? Infinity) < x || same(value(n.id, x).to, node.value));
      if (steady) {
        const x = seek(n.value, (v) => {
          const r = value(n.id, v);
          return r.ok && !same(r.to, node.value);
        }, n.range);
        if (x !== undefined) hit = { value: x, to: value(n.id, x).to };
      }
    }
    if (!hit)
      for (const s of suggestionsFor(flow, n.id, evaluate)) {
        const r = value(n.id, s.value);
        if (r.ok && !same(r.to, node.value)) {
          hit = { value: s.value, to: r.to };
          break;
        }
      }
    if (!hit) continue;
    // Only the decisions on the way to this one, not what it feeds.
    const between = [...downstream(flow, n.id)].filter((d) => d !== id && downstream(flow, d).has(id));
    let next: Record<string, unknown> = {};
    try {
      next = between.length ? evaluate(between, { [n.id]: hit.value }) : {};
    } catch {
      // Nothing to show on the way.
    }
    const via = between.filter((d) => d in next && !same(next[d], flow.nodes.get(d)?.value)).map((d) => ({ node: d, from: flow.nodes.get(d)?.value, to: next[d] }));
    let beyond: Counterfactual["beyond"];
    if (typeof n.value === "number" && typeof hit.value === "number") {
      const dir = hit.value > n.value ? 1 : -1;
      const d = Math.abs(hit.value - n.value);
      const edge = dir > 0 ? n.range?.max : n.range?.min;
      const probes = [hit.value + dir * d, hit.value + dir * 2 * d, hit.value + dir * 4 * d].map((x) => (edge === undefined ? x : dir > 0 ? Math.min(edge, x) : Math.max(edge, x)));
      if (probes.every((x) => same(value(n.id, x).to, hit.to))) beyond = dir > 0 ? "up" : "down";
    }
    out.push({ input: n.id, value: hit.value, to: hit.to, via, ...(beyond ? { beyond } : {}) });
    if (out.length === max) break;
  }
  return out;
}

export function onlyPath(flow: FlowModel, keep: Set<string>): FlowModel {
  const rows = flow.rows.map((r) => ({ ...r, nodes: r.nodes.filter((n) => keep.has(n.id)) })).filter((r) => r.nodes.length);
  return { ...flow, rows, edges: flow.edges.filter((e) => keep.has(e.from) && keep.has(e.to)) };
}

/**
 * Everything a node depends on and everything it affects: the path to light up when a person picks it. Guards
 * (a rule reading a decision) are left out, or a rule that writes an input would light the whole tree.
 */
export function pathThrough(flow: FlowModel, id: string): { nodes: Set<string>; edges: Set<string> } {
  const usable = flow.edges.filter((e) => !(e.kind === "reads" && flow.nodes.get(e.to)?.kind === "rule"));
  const walk = (start: string, dir: "up" | "down") => {
    const seen = new Set([start]);
    const todo = [start];
    while (todo.length) {
      const at = todo.pop()!;
      for (const e of usable) {
        const n = dir === "up" ? (e.to === at ? e.from : undefined) : e.from === at ? e.to : undefined;
        if (n && !seen.has(n)) {
          seen.add(n);
          todo.push(n);
        }
      }
    }
    return seen;
  };
  const before = walk(id, "up");
  const after = walk(id, "down");
  const nodes = new Set([...before, ...after]);
  const edges = new Set(usable.filter((e) => (before.has(e.from) && before.has(e.to)) || (after.has(e.from) && after.has(e.to))).map((e) => e.id));
  return { nodes, edges };
}

/** A node's neighbours in words, for its details: where it comes from and what it affects. */
export function neighbours(flow: FlowModel, id: string): { from: { node: FlowNode; edge: FlowEdge }[]; to: { node: FlowNode; edge: FlowEdge }[] } {
  const pick = (e: FlowEdge, other: string) => ({ node: flow.nodes.get(other)!, edge: e });
  // One entry per neighbour: a rule that both reads and is started by a decision is named once.
  const once = <T extends { node: FlowNode }>(list: T[]) => list.filter((x, i) => list.findIndex((y) => y.node.id === x.node.id) === i);
  return {
    from: once(flow.edges.filter((e) => e.to === id && flow.nodes.has(e.from)).map((e) => pick(e, e.from))),
    to: once(flow.edges.filter((e) => e.from === id && flow.nodes.has(e.to)).map((e) => pick(e, e.to))),
  };
}

/** The decision right now, top to bottom: what was entered, what was decided and why, what the screen shows. */
export function summaryOf(flow: FlowModel): FlowNode[] {
  return flow.rows.filter((r) => r.kind === "inputs" || r.kind === "decisions" || r.kind === "screen").flatMap((r) => r.nodes);
}


const sourceMatches = (path: string, source: string) => path === source || source.startsWith(`${path}/`) || path.startsWith(`${source}/`);
const arr = <T,>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const cid = (id: string) => `c:${id}`;
const fid = (name: string) => `fn:${name}`;

function effectLine(e: Effect): string {
  if ("set" in e) return `${e.set} ← ${e.to}`;
  if ("call" in e) return `${e.call}()`;
  if ("raise" in e) return `↑ ${e.raise}`;
  if ("send" in e) return `→ ${e.send}${e.delayMs ? ` (${e.delayMs} ms)` : ""}`;
  if ("cancel" in e) return `✕ ${e.cancel}`;
  if ("if" in e) return `if ${e.if}`;
  if ("log" in e) return `log`;
  return "";
}

export interface FlowSource {
  view: LiveView;
  journal: JournalEntry[];
  modules: Record<string, DecisionGraph>;
  links: ComponentLink[];
  states: Map<string, ComponentState>;
  explain: (name: string) => ExplainedTable | undefined;
  locale?: string;
}

export function buildFlow({ view, journal, modules, links, states, explain, locale }: FlowSource): FlowModel {
  const w = flowWords(locale);
  const inputs: Record<string, { source?: string; description?: string; allowed?: string }> = {};
  const decisions: Record<string, { description?: string; expression?: string }> = {};
  const rules: Record<string, { on: string[]; does: string[]; description?: string }> = {};
  for (const g of Object.values(modules)) {
    for (const [k, d] of Object.entries(g.inputs ?? {})) inputs[k] = { source: d.source, description: d.description, allowed: d.allowed };
    for (const [k, d] of Object.entries(g.decisions ?? {})) decisions[k] = { description: d.description, expression: d.expression ?? (d.context ? d.result : undefined) };
    for (const [k, r] of Object.entries(g.rules ?? {})) rules[k] = { on: arr(r.on), does: r.do.map(effectLine).filter(Boolean), description: r.description };
  }
  const engineNames = new Set(view.nodes.map((n) => n.id));
  const isReaction = (on: string[]) => on.length > 0 && on.every((o) => /^(changed|done|error)\./.test(o));

  // Components: the ones the user acts through on top, the ones that show results near the bottom.
  const writesInput = (l: ComponentLink) => l.writes.some((p) => Object.values(inputs).some((i) => i.source && sourceMatches(p, i.source)));
  const emitReads = new Set(links.flatMap((l) => l.emits.flatMap((e) => e.reads)));
  const touch = links.filter((l) => l.emits.length || writesInput(l) || l.writes.some((p) => emitReads.has(p)));
  const screen = links.filter((l) => !touch.includes(l) && l.decides.some((n) => engineNames.has(n)));

  const nodes = new Map<string, FlowNode>();
  const add = (n: FlowNode) => nodes.set(n.id, n);
  for (const l of [...touch, ...screen])
    add({ id: cid(l.id), kind: "component", row: touch.includes(l) ? "touch" : "screen", label: l.label, title: l.label, component: { type: l.component, state: states.get(l.id) ?? { kind: "text", text: "" }, link: l } });
  const layer = new Map(view.nodes.map((n) => [n.id, n.layer]));
  for (const n of view.nodes) {
    const value = view.values[n.id];
    if (n.kind === "input") add({ id: n.id, kind: "input", row: "inputs", label: n.label, title: titleOf(n.label, inputs[n.id]?.description ?? n.description), value, source: inputs[n.id]?.source, description: inputs[n.id]?.description ?? n.description });
    else if (n.kind === "decision") {
      const table = explain(n.id);
      add({ id: n.id, kind: "decision", row: "decisions", label: n.label, title: titleOf(n.label, decisions[n.id]?.description ?? n.description), value, description: decisions[n.id]?.description ?? n.description, ...(table ? { table } : { expression: decisions[n.id]?.expression ?? n.detail }) });
    } else if (n.kind === "rule") add({ id: n.id, kind: "rule", row: isReaction(rules[n.id]?.on ?? []) ? "app" : "rules", label: n.label, title: titleOf(n.label, rules[n.id]?.description ?? n.description), description: rules[n.id]?.description ?? n.description, on: rules[n.id]?.on, does: rules[n.id]?.does });
    else if (n.kind === "machine") add({ id: n.id, kind: "machine", row: "rules", label: n.label, title: titleOf(n.label, n.description), value, description: n.description, expression: n.detail });
    else if (n.kind === "function") {
      const label = `${n.label.replace(/^fn:/, "").replace(/\(\)$/, "")}()`;
      add({ id: n.id, kind: "function", row: "app", label, title: label });
    }
  }

  const edges: FlowEdge[] = [];
  const edge = (from: string, to: string, kind: FlowEdgeKind, label?: string) => {
    if (!nodes.has(from) || !nodes.has(to) || from === to) return;
    const id = `${from}>${to}>${kind}`;
    if (!edges.some((e) => e.id === id)) edges.push({ id, from, to, kind, ...(label ? { label } : {}) });
  };
  for (const l of touch) {
    for (const p of l.writes) {
      for (const [name, i] of Object.entries(inputs)) if (i.source && sourceMatches(p, i.source)) edge(cid(l.id), name, "writes", p);
      for (const other of touch) if (other !== l && other.emits.some((e) => e.reads.includes(p))) edge(cid(l.id), cid(other.id), "feeds", p);
    }
    for (const e of l.emits) for (const [name, r] of Object.entries(rules)) if (r.on.some((o) => matchesEvent(o, e.event))) edge(cid(l.id), name, "emits", e.event);
  }
  for (const e of view.edges) edge(e.from, e.to, e.kind);
  for (const l of screen) for (const n of l.decides) edge(n, cid(l.id), l.component === "Show" ? "shows" : "reads");

  // Inputs: can a person change it, and to what (a Slider's range and step, the input's allowed range).
  for (const n of nodes.values()) {
    if (n.kind !== "input") continue;
    const writers = edges.filter((e) => e.to === n.id && (e.kind === "writes" || e.kind === "sets"));
    n.actionable = writers.length > 0;
    const slider = writers.map((e) => nodes.get(e.from)?.component?.state).find((st) => st?.kind === "slider");
    const allowed = thresholdsIn(inputs[n.id]?.allowed ?? "");
    const min = allowed.find((t) => t.op === ">=")?.at;
    const max = allowed.find((t) => t.op === "<=")?.at;
    if (slider?.kind === "slider") n.range = { min: Math.max(slider.min, min ?? -Infinity), max: Math.min(slider.max, max ?? Infinity), step: slider.step };
    else if (min !== undefined || max !== undefined) n.range = { ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}) };
  }

  // Rows: decisions get one row per dependency layer, so every arrow between decisions points down.
  const rows: FlowRow[] = [];
  const row = (kind: FlowRowKind, title: string, list: FlowNode[], id: string = kind) => list.length && rows.push({ id, kind, title, nodes: list });
  const byRow = (k: FlowRowKind) => [...nodes.values()].filter((n) => n.row === k);
  row("touch", w.rows.touch, byRow("touch"));
  row("rules", w.rows.rules, byRow("rules"));
  row("inputs", w.rows.inputs, byRow("inputs"));
  const ds = byRow("decisions");
  const layers = [...new Set(ds.map((n) => layer.get(n.id) ?? 1))].sort((a, b) => a - b);
  layers.forEach((L, i) =>
    row(
      "decisions",
      layers.length > 1 ? w.decisionRow(i + 1) : w.rows.decisions,
      ds.filter((n) => (layer.get(n.id) ?? 1) === L).sort((a, b) => a.label.localeCompare(b.label)),
      `decisions-${i + 1}`,
    ),
  );
  row("screen", w.rows.screen, byRow("screen"));
  // Reactions first, then the functions they call.
  row("app", w.rows.app, byRow("app").sort((a, b) => Number(a.kind === "function") - Number(b.kind === "function") || a.label.localeCompare(b.label)));

  // A component with no label of its own ("Text · kargoMesaji") is named after what it shows.
  for (const l of screen) {
    const n = nodes.get(cid(l.id));
    const decided = l.decides.length === 1 ? nodes.get(l.decides[0]) : undefined;
    if (n && decided && l.label === `${l.component} · ${l.decides[0]}`) n.title = decided.title;
  }
  orderRows(rows, edges);
  addReasons(nodes, edges, view.values, w, locale);
  return { revision: view.revision, rows, nodes, edges, steps: buildSteps(journal, nodes, edges, touch, screen, w, locale) };
}

/**
 * Where each node sits across its row (`x`, 0 to 1), so arrows run as straight down as they can: each row after the
 * first is ordered and placed by where its nodes' sources sit in the rows above (the barycenter step of layered
 * graph drawing), then spread so no two share a slot. The top row keeps the screen's order.
 */
function orderRows(rows: FlowRow[], edges: FlowEdge[]) {
  const widest = Math.max(1, ...rows.map((r) => r.nodes.length));
  const slot = 1 / widest;
  const x = new Map<string, number>();
  rows[0]?.nodes.forEach((n, i, all) => x.set(n.id, (i + 0.5) / all.length));
  for (const r of rows.slice(1)) {
    const want = new Map<string, number>();
    const mean = (id: string) => {
      const from = edges.filter((e) => e.to === id && (x.has(e.from) || want.has(e.from))).map((e) => x.get(e.from) ?? want.get(e.from)!);
      return from.length ? from.reduce((a, b) => a + b, 0) / from.length : undefined;
    };
    // Sources above first, then sources in the same row (a function under the rule that calls it).
    for (let pass = 0; pass < 2; pass++) for (const n of r.nodes) if (!want.has(n.id)) { const m = mean(n.id); if (m !== undefined) want.set(n.id, m); }
    r.nodes.forEach((n, i) => want.has(n.id) || want.set(n.id, 1 + i));
    r.nodes.sort((a, b) => want.get(a.id)! - want.get(b.id)!);
    const placed = r.nodes.map((n) => Math.min(1, want.get(n.id)!));
    for (let i = 0; i < placed.length; i++) placed[i] = Math.max(placed[i], (i + 0.5) * slot, i ? placed[i - 1] + slot : 0);
    for (let i = placed.length - 1; i >= 0; i--) placed[i] = Math.min(placed[i], 1 - (placed.length - i - 0.5) * slot, i < placed.length - 1 ? placed[i + 1] - slot : 1);
    r.nodes.forEach((n, i) => x.set(n.id, placed[i]));
  }
  for (const r of rows) for (const n of r.nodes) n.x = x.get(n.id);
}

/** Columns for a row of `count` nodes in a grid of `columns`: each node near its `x`, none sharing one. */
export function rowColumns(xs: number[], columns: number): number[] | undefined {
  if (xs.length > columns) return undefined;
  const out = xs.map((x) => Math.min(columns - 1, Math.max(0, Math.floor(x * columns))));
  for (let i = 1; i < out.length; i++) out[i] = Math.max(out[i], out[i - 1] + 1);
  for (let i = out.length - 1; i >= 0; i--) out[i] = Math.min(out[i], columns - (out.length - i), i < out.length - 1 ? out[i + 1] - 1 : columns - 1);
  return out;
}

function buildSteps(journal: JournalEntry[], nodes: Map<string, FlowNode>, edges: FlowEdge[], touch: ComponentLink[], screen: ComponentLink[], w: FlowWords, locale?: string): FlowStep[] {
  const bySeq = new Map(journal.map((j) => [j.seq, j]));
  const rootCache = new Map<number, number>();
  const rootOf = (j: JournalEntry): number => {
    const known = rootCache.get(j.seq);
    if (known !== undefined) return known;
    const parent = j.cause === undefined ? undefined : bySeq.get(j.cause);
    const r = parent ? rootOf(parent) : j.seq;
    rootCache.set(j.seq, r);
    return r;
  };
  const groups = new Map<number, JournalEntry[]>();
  for (const j of journal) {
    const r = rootOf(j);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r)!.push(j);
  }
  const writers = (input: string) => {
    const src = nodes.get(input)?.source;
    return src ? touch.filter((l) => l.writes.some((p) => sourceMatches(p, src))) : [];
  };

  const steps: FlowStep[] = [];
  for (const [rootSeq, entries] of groups) {
    const root = bySeq.get(rootSeq)!;
    const chain: FlowLink[] = [];
    const lit = new Set<string>();
    const problems: string[] = [];
    const push = (node: string, note?: string, tone?: FlowLink["tone"]) => {
      if (!nodes.has(node)) return;
      lit.add(node);
      const at = chain.findIndex((c) => c.node === node);
      if (at >= 0) chain[at] = { node, note: note ?? chain[at].note, tone: tone ?? chain[at].tone };
      else chain.push({ node, ...(note ? { note } : {}), ...(tone ? { tone } : {}) });
    };
    let title = "";
    let tone: FlowStep["tone"];
    const data = (root.data ?? {}) as Record<string, unknown>;
    const list = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);

    switch (root.kind) {
      case "patch": {
        const added = list(data.added);
        const changed = list(data.changed);
        const removed = list(data.removed);
        const rev = Number(data.revision);
        title = rev === 1 && !changed.length && !removed.length ? w.built(added.length) : w.patched(rev, [added.length && `+ ${added.join(", ")}`, changed.length && `~ ${changed.join(", ")}`, removed.length && `− ${removed.join(", ")}`].filter(Boolean).join(" · "));
        tone = "positive";
        for (const n of [...added, ...changed]) if (rev > 1) push(n, added.includes(n) ? "+" : "~", "positive");
        break;
      }
      case "rejected":
        title = w.rejected;
        tone = "negative";
        // The engine words problems for the agent ("2 problem(s): …"); the list itself is what a person needs.
        if (root.message) problems.push(...root.message.replace(/^\d+ problem\(s\): /, "").split(/; (?=[\w.]+: )/));
        break;
      case "set": {
        const by = writers(root.name);
        title = by.length ? w.edited(by[0].label) : w.editedInput(root.name);
        for (const l of by) push(cid(l.id), showValue(root.to, locale));
        break;
      }
      case "event": {
        const by = touch.filter((l) => l.emits.some((e) => e.event === root.name));
        if (root.actor === "user" && by.length) {
          title = w.pressed(by[0].label, root.name);
          for (const l of by) {
            for (const p of l.emits.flatMap((e) => e.reads)) for (const f of touch) if (f.writes.includes(p)) push(cid(f.id));
            push(cid(l.id), root.name);
          }
        } else title = root.actor === "engine" ? w.timer(root.name) : w.sent(root.name);
        break;
      }
      case "read":
        title = root.status === "explain" ? w.asked(root.name) : root.status === "inspect" ? w.inspected : w.evaluated(root.name);
        for (const n of root.name.split(", ")) push(n);
        break;
      default:
        title = root.name;
    }

    const changes = new Map<string, FlowChange>();
    for (const j of entries) {
      if (j.kind === "rule") push(j.name, w.ranRule);
      else if (j.kind === "set" || j.kind === "decision" || j.kind === "transition") {
        const prev = changes.get(j.name);
        changes.set(j.name, { name: j.name, from: prev ? prev.from : j.from, to: j.to });
        if (j.kind === "set" && j !== root) for (const l of writers(j.name)) if (root.kind === "set") push(cid(l.id), showValue(j.to, locale));
        push(j.name, change(prev ? prev.from : j.from, j.to, locale), j.message ? "warning" : undefined);
        if (j.message) problems.push(`${j.name}: ${j.message}`);
      } else if (j.kind === "call") {
        const bad = j.status === "error" || j.status === "timeout";
        push(fid(j.name), w.callStatus[j.status ?? ""] ?? j.status, bad ? "negative" : j.status === "stale" || j.status === "cancelled" || j.status === "dropped" ? "warning" : undefined);
        if (bad && j.message) problems.push(`${j.name}(): ${j.message}`);
      } else if (j.kind === "error") problems.push(j.message ?? j.name);
    }
    // What the person sees change: components that read a changed name.
    for (const l of screen) {
      const hit = l.decides.filter((n) => changes.has(n));
      if (!hit.length) continue;
      const c = changes.get(hit[0])!;
      if (l.component === "Show" && typeof c.to === "boolean") push(cid(l.id), c.from === undefined ? (c.to ? w.visible : w.hidden) : c.to ? w.shown : w.hiddenNow);
      else if (l.rows) {
        const rowsHit = l.rows.filter((r) => r.decides.some((n) => changes.has(n)));
        push(cid(l.id), rowsHit.map((r) => `${r.label}: ${change(changes.get(r.decides.find((n) => changes.has(n))!)!.from, changes.get(r.decides.find((n) => changes.has(n))!)!.to, locale)}`).join(" · "));
      } else push(cid(l.id), change(c.from, c.to, locale));
    }
    if (problems.length) tone = tone ?? "negative";

    // Chain order: what started it, then the rows from top to bottom.
    const order: FlowRowKind[] = ["touch", "rules", "inputs", "decisions", "screen", "app"];
    const first = chain[0]?.node;
    chain.sort((a, b) => (a.node === first ? -1 : b.node === first ? 1 : 0) || order.indexOf(nodes.get(a.node)!.row) - order.indexOf(nodes.get(b.node)!.row));
    steps.push({
      id: rootSeq,
      actor: root.actor,
      at: root.at,
      title,
      ...(tone ? { tone } : {}),
      chain,
      changes: [...changes.values()],
      problems,
      nodes: [...lit],
      edges: edges.filter((e) => lit.has(e.from) && lit.has(e.to)).map((e) => e.id),
      entries,
    });
  }
  return steps.sort((a, b) => a.id - b.id);
}

/* ── Hook ── */

/** The flow of a surface, rebuilt when its data or its engine changes. */
export function useDecisionFlow(processor: MessageProcessor, surfaceId: string, locale?: string): { flow: FlowModel | undefined; engine: DecisionEngine | undefined } {
  const subscribe = React.useCallback((fn: () => void) => processor.subscribe(fn), [processor]);
  const engine = React.useSyncExternalStore(subscribe, () => processor.decisions(surfaceId), () => processor.decisions(surfaceId));
  const surfaceRev = React.useSyncExternalStore(subscribe, () => processor.getSurface(surfaceId)?.revision ?? -1, () => processor.getSurface(surfaceId)?.revision ?? -1);
  const engineSub = React.useCallback((fn: () => void) => engine?.subscribe(fn) ?? (() => {}), [engine]);
  const version = React.useSyncExternalStore(engineSub, () => engine?.version ?? -1, () => engine?.version ?? -1);
  const flow = React.useMemo(() => {
    const surface = processor.getSurface(surfaceId);
    const eng = engine;
    if (!eng || !surface) return undefined;
    const links = surfaceLinks(surface);
    const ctx = processor.context(surface);
    const states = new Map<string, ComponentState>();
    for (const l of links) {
      try {
        states.set(l.id, componentState(l, surface, ctx));
      } catch {
        // A value the renderer cannot compute right now (a typo in decide) is drawn as empty; the surface shows the error.
      }
    }
    return buildFlow({
      view: eng.view(),
      journal: eng.journal(),
      modules: eng.graph(),
      links,
      states,
      explain: (name) => {
        try {
          return eng.explain(name)?.table;
        } catch {
          return undefined;
        }
      },
      locale: locale ?? processor.options.locale,
    });
    // surfaceRev and version are the change signals: the processor and engine objects stay the same.
  }, [processor, surfaceId, engine, surfaceRev, version, locale]);
  return { flow, engine };
}
