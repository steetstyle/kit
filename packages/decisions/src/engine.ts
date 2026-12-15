// The runtime: holds the graph, its variables and machine states, and runs events to completion.
//
// Model (sources in docs/decisions.md):
// - Decisions are computed lazily and memoised; a change marks its dependents dirty and they are pulled again in
//   dependency order, so nobody sees a half-updated graph (glitch-free, as in TC39 Signals).
// - Events run to completion as in W3C SCXML: one external event, then every internal event it raised, then eventless
//   transitions, until nothing is left; only then is the next external event taken. Guards are evaluated before any
//   effect runs (selection, then execution). An error in an effect stops its block and raises error.execution.
// - Async calls (SCXML invoke) end as external events. A call that was replaced, cancelled or timed out is stale:
//   its result is dropped. Per key, concurrency is switch, queue, drop or parallel.
// - Everything that happens is written to a journal with who caused it (agent, user, app, engine) and what caused it.
import { equal, evaluateNode, fromFeel, kindOf, parseDate, parseExpression, parseUnaryTests, testInput, toFeel, type FeelDate, type FeelEnv, type FeelValue } from "./feel.ts";
import { analyse, graphView, merge, type GraphView, type Merged, type Structure } from "./graph.ts";
import { evaluateTable, type TableTrace } from "./table.ts";
import type { Actor, DecisionGraph, Effect, FeelArgs, Kind, Operation, Problem, TableRule, Transition, ValueType } from "./types.ts";

/* ── Host interfaces ── */

export interface AbortSignalLike {
  readonly aborted: boolean;
  addEventListener(type: "abort", listener: () => void): void;
}
export interface EventInfo {
  name: string;
  data: unknown;
  actor: Actor;
  /** True only for events that came straight from a user gesture (click, submit), never for later async ones. */
  userActivation: boolean;
}
export interface CallContext {
  signal: AbortSignalLike;
  /** The event whose effects made the call. */
  event: EventInfo;
  key: string;
}
/** An app function the graph can call. Return a value or a promise; throw or reject for an error. */
export type HostFunction = (args: Record<string, unknown>, ctx: CallContext) => unknown;

export interface Timers {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

export interface EngineOptions {
  /** One module named "main". */
  graph?: DecisionGraph;
  /** Several modules (A2UI: one per Decisions component). */
  modules?: Record<string, DecisionGraph>;
  functions?: Record<string, HostFunction> | ((name: string) => HostFunction | undefined);
  /** Reads an input's source (A2UI: a JSON Pointer into the data model). */
  read?: (source: string) => unknown;
  /** Writes an input's source. The host may call dataChanged() from inside; the engine expects it. */
  write?: (source: string, value: unknown) => void;
  /** Clock for the journal and today(); injected for tests and replays. */
  now?: () => number;
  timers?: Timers;
  /** BCP 47 locale for upper case() / lower case(). */
  locale?: string;
  /** Journal entries kept (oldest dropped first). Default 1000. */
  journalLimit?: number;
}

/* ── Journal ── */

export type JournalKind = "patch" | "rejected" | "event" | "rule" | "transition" | "set" | "decision" | "call" | "send" | "cancel" | "error" | "log" | "read";
export interface JournalEntry {
  seq: number;
  /** ms timestamp from the engine's clock */
  at: number;
  /** Run-to-completion step it belongs to. */
  step: number;
  /** Who started the chain: the agent's patch or event, the user's input, the app, or the engine itself (timers). */
  actor: Actor;
  kind: JournalKind;
  /** What it is about: the event, rule, input, decision, machine or function name. */
  name: string;
  /** seq of the event entry (or patch) that led to this one. */
  cause?: number;
  from?: unknown;
  to?: unknown;
  data?: unknown;
  /** call: started | queued | dropped | done | error | timeout | cancelled | stale; event: external | internal. */
  status?: string;
  message?: string;
}

/* ── Results ── */

export interface TestFailure {
  test: string;
  module: string;
  name: string;
  expected: unknown;
  actual: unknown;
  warnings?: string[];
}
export interface Changes {
  added: string[];
  changed: string[];
  removed: string[];
}
export type ApplyResult =
  | ({ ok: true; revision: number } & Changes)
  | { ok: false; revision: number; conflict?: true; problems?: Problem[]; failures?: TestFailure[] };

export type How =
  | { expression: string }
  | { table: TableTrace }
  | { context: { name: string; expression: string; value: FeelValue }[]; result?: string };
interface Computed {
  value: FeelValue;
  how: How;
  warnings: string[];
}

/** Why a value is what it is, as a tree down to the inputs (the decision tree an agent or a person reads). */
export interface Explanation {
  name: string;
  kind: Kind;
  value: unknown;
  description?: string;
  type?: ValueType;
  /** Input: where it comes from. */
  source?: string;
  /** Machine: its states. */
  states?: string[];
  expression?: string;
  table?: ExplainedTable;
  context?: { name: string; expression: string; value: unknown }[];
  result?: string;
  /** Rule: when it runs and what it does. */
  rule?: { on: string[]; when?: string; sets: string[]; calls: string[] };
  requires: Explanation[];
  warnings?: string[];
  /** Shown once already higher up in this tree. */
  repeated?: true;
}
export interface ExplainedTable {
  hitPolicy: string;
  inputs: { expression: string; label?: string; value: unknown }[];
  outputs: string[];
  rules: { index: number; when: string[]; then: string[]; annotation?: string; entries: (boolean | null)[]; matched: boolean; output?: unknown }[];
  hits: number[];
  usedDefault: boolean;
  error?: string;
}

export interface Inspection {
  revision: number;
  modules: Record<string, DecisionGraph>;
  inputs: Record<string, { value: unknown; type?: ValueType; source?: string; module: string }>;
  decisions: Record<string, { value: unknown; requires: string[]; module: string; warnings?: string[] }>;
  rules: Record<string, { on: string[]; reads: string[]; sets: string[]; calls: string[]; module: string }>;
  machines: Record<string, { state: string; states: string[]; module: string }>;
  pending: { sends: { id: string; event: string; dueAt: number }[]; calls: { id: number; function: string; key: string; startedAt: number }[] };
  lastSeq: number;
}

export interface LiveView extends GraphView {
  revision: number;
  values: Record<string, unknown>;
  /** Names that took part in the latest run (fired rules, set inputs, changed decisions, taken transitions). */
  active: string[];

}

/* ── Helpers ── */

const has = (o: object | undefined, k: string) => !!o && Object.hasOwn(o, k);
const arr = <T,>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const clone = <T,>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));
const MAX_MICROSTEPS = 1000;

function coerce(raw: unknown, type?: ValueType): FeelValue {
  const v = toFeel(raw);
  if (type === "date" && typeof v === "string") return parseDate(v);
  return v;
}
function typeOk(v: FeelValue, t?: ValueType): boolean {
  return !t || t === "any" || v === null || kindOf(v) === t;
}

/** SCXML event descriptor matching: "*" matches all; otherwise token prefix ("error" matches "error.execution"). */
export function matchesEvent(descriptor: string, event: string): boolean {
  if (descriptor === "*") return true;
  const d = descriptor.endsWith(".*") ? descriptor.slice(0, -2) : descriptor;
  return event === d || event.startsWith(`${d}.`);
}

const g = globalThis as unknown as {
  setTimeout(fn: () => void, ms: number): unknown;
  clearTimeout(h: unknown): void;
  AbortController?: new () => { signal: AbortSignalLike; abort(reason?: unknown): void };
};
const defaultTimers: Timers = { set: (fn, ms) => g.setTimeout(fn, ms), clear: (h) => g.clearTimeout(h) };
function makeController(): { signal: AbortSignalLike; abort(): void } {
  if (g.AbortController) return new g.AbortController();
  const listeners: (() => void)[] = [];
  const signal = { aborted: false, addEventListener: (_t: "abort", fn: () => void) => void listeners.push(fn) };
  return {
    signal,
    abort() {
      if (signal.aborted) return;
      signal.aborted = true;
      listeners.forEach((fn) => fn());
    },
  };
}

/* ── Computation (shared by the live engine, simulations and tests) ── */

interface Base {
  today: () => FeelDate | null;
  locale?: string;
}
class Computer {
  readonly cache = new Map<string, Computed>();
  private computing = new Set<string>();
  readonly m: Merged;
  private input: (name: string) => FeelValue;
  private machine: (name: string) => FeelValue;
  private base: Base;
  constructor(m: Merged, input: (name: string) => FeelValue, machine: (name: string) => FeelValue, base: Base) {
    this.m = m;
    this.input = input;
    this.machine = machine;
    this.base = base;
  }
  env(frame?: Map<string, FeelValue>, warn?: (w: string) => void, event?: FeelValue): FeelEnv {
    return {
      locale: this.base.locale,
      today: () => this.base.today() ?? (null as unknown as FeelDate),
      warn,
      lookup: (n) => {
        if (frame?.has(n)) return frame.get(n);
        if (n === "event" && event !== undefined) return event;
        return this.value(n);
      },
    };
  }
  value(n: string): FeelValue | undefined {
    if (has(this.m.inputs, n)) return this.input(n);
    if (has(this.m.decisions, n)) return this.decision(n).value;
    if (has(this.m.machines, n)) return this.machine(n);
    return undefined;
  }
  decision(name: string): Computed {
    const hit = this.cache.get(name);
    if (hit) return hit;
    const def = this.m.decisions[name];
    if (this.computing.has(name)) return { value: null, how: { expression: def.expression ?? "" }, warnings: [`"${name}" depends on itself.`] };
    this.computing.add(name);
    const warnings: string[] = [];
    const warn = (w: string) => void (warnings.length < 20 && warnings.push(w));
    let value: FeelValue = null;
    let how: How = { expression: def.expression ?? "" };
    try {
      if (def.expression !== undefined) {
        value = evaluateNode(parseExpression(def.expression), this.env(undefined, warn));
      } else if (def.table) {
        const r = evaluateTable(def.table, this.env(undefined, warn));
        value = r.value;
        how = { table: r.trace };
        if (r.trace.error) warn(r.trace.error);
      } else if (def.context) {
        const frame = new Map<string, FeelValue>();
        const env = this.env(frame, warn);
        const entries: { name: string; expression: string; value: FeelValue }[] = [];
        for (const e of def.context) {
          const v = evaluateNode(parseExpression(e.expression), env);
          frame.set(e.name, v);
          entries.push({ name: e.name, expression: e.expression, value: v });
        }
        value = def.result !== undefined ? evaluateNode(parseExpression(def.result), env) : Object.fromEntries(frame);
        how = { context: entries, ...(def.result !== undefined ? { result: def.result } : {}) };
      }
    } catch (e) {
      warn((e as Error).message);
      value = null;
    } finally {
      this.computing.delete(name);
    }
    if (!typeOk(value, def.type)) {
      warn(`"${name}" should be a ${def.type} but is a ${kindOf(value)}, so it is null.`);
      value = null;
    }
    const c = { value, how, warnings };
    this.cache.set(name, c);
    return c;
  }
}

function todayFrom(now: () => number): () => FeelDate | null {
  return () => {
    const d = new Date(now());
    return parseDate(`${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  };
}

/** Runs the graph's embedded tests in isolation: test inputs, other inputs at their defaults, machines at their initial state. */
export function runTests(m: Merged, base: Base): TestFailure[] {
  const failures: TestFailure[] = [];
  m.tests.forEach(({ module, test }, i) => {
    const inputs = new Map(Object.entries(test.inputs ?? {}).map(([k, v]) => [k, coerce(v, m.inputs[k]?.type)]));
    const comp = new Computer(
      m,
      (n) => (inputs.has(n) ? inputs.get(n)! : coerce(m.inputs[n].default, m.inputs[n].type)),
      (n) => m.machines[n]?.initial ?? null,
      base,
    );
    for (const [name, expected] of Object.entries(test.expect ?? {})) {
      const actual = comp.value(name) ?? null;
      const want = coerce(expected, m.decisions[name]?.type ?? m.inputs[name]?.type);
      if (equal(actual, want) === true || JSON.stringify(fromFeel(actual)) === JSON.stringify(expected)) continue;
      const warnings = has(m.decisions, name) ? comp.decision(name).warnings : [];
      failures.push({ test: test.name ?? `#${i + 1}`, module, name, expected, actual: fromFeel(actual), ...(warnings.length ? { warnings } : {}) });
    }
  });
  return failures;
}

/* ── Patches ── */

const KEY_OF: Record<string, "inputs" | "decisions" | "rules" | "machines"> = {
  setInput: "inputs",
  setDecision: "decisions",
  setRule: "rules",
  setMachine: "machines",
};
const ALL_KEYS = ["inputs", "decisions", "rules", "machines"] as const;

function findName(modules: Map<string, DecisionGraph>, name: string) {
  for (const [module, graph] of modules) for (const key of ALL_KEYS) if (has(graph[key], name)) return { module, key, graph };
  return undefined;
}

function applyOp(modules: Map<string, DecisionGraph>, op: Operation, path: string, problems: Problem[]) {
  const fail = (message: string) => void problems.push({ path, message });
  if (!op || typeof op !== "object" || typeof (op as { op?: unknown }).op !== "string") return fail("An operation is an object with an op field.");
  const moduleOf = (m: string | undefined) => {
    const name = m ?? "main";
    if (!modules.has(name)) modules.set(name, {});
    return modules.get(name)!;
  };
  switch (op.op) {
    case "define":
      if (!op.graph || typeof op.graph !== "object") return fail("define needs a graph object.");
      modules.set(op.module ?? "main", clone(op.graph));
      return;
    case "removeModule":
      if (!modules.delete(op.module)) fail(`There is no module "${op.module}".`);
      return;
    case "setInput":
    case "setDecision":
    case "setRule":
    case "setMachine": {
      if (typeof op.name !== "string" || !op.name) return fail("Needs a name.");
      if (!op.value || typeof op.value !== "object") return fail("Needs a value object.");
      const key = KEY_OF[op.op];
      const at = findName(modules, op.name);
      const target = op.module ?? at?.module ?? "main";
      if (at && (at.key !== key || at.module !== target)) delete (at.graph[at.key] as Record<string, unknown>)[op.name];
      const graph = moduleOf(target);
      ((graph[key] ??= {}) as Record<string, unknown>)[op.name] = clone(op.value);
      return;
    }
    case "remove": {
      const at = findName(modules, op.name);
      if (!at) return fail(`Nothing is named "${op.name}".`);
      delete (at.graph[at.key] as Record<string, unknown>)[op.name];
      return;
    }
    case "setTableRule":
    case "insertTableRule":
    case "removeTableRule": {
      const at = findName(modules, op.decision);
      const table = at?.key === "decisions" ? at.graph.decisions![op.decision].table : undefined;
      if (!table) return fail(`"${op.decision}" is not a decision with a table.`);
      const n = table.rules.length;
      if (op.op === "insertTableRule") {
        const i = op.index ?? n;
        if (!Number.isInteger(i) || i < 0 || i > n) return fail(`index is 0 to ${n}.`);
        table.rules.splice(i, 0, clone(op.rule) as TableRule);
      } else {
        if (!Number.isInteger(op.index) || op.index < 0 || op.index >= n) return fail(`index is 0 to ${n - 1} (the table has ${n} rules).`);
        if (op.op === "setTableRule") table.rules[op.index] = clone(op.rule) as TableRule;
        else table.rules.splice(op.index, 1);
      }
      return;
    }
    case "setTests":
      if (!Array.isArray(op.tests)) return fail("tests is a list.");
      moduleOf(op.module).tests = clone(op.tests);
      return;
    default:
      fail(`Unknown op "${(op as { op: string }).op}". Use define, removeModule, setInput, setDecision, setRule, setMachine, remove, setTableRule, insertTableRule, removeTableRule or setTests.`);
  }
}

function describeOp(op: Operation): string {
  switch (op.op) {
    case "define":
      return `define module ${op.module ?? "main"}`;
    case "removeModule":
      return `remove module ${op.module}`;
    case "remove":
      return `remove ${op.name}`;
    case "setTableRule":
    case "removeTableRule":
      return `${op.op} ${op.decision}[${op.index}]`;
    case "insertTableRule":
      return `insertTableRule ${op.decision}[${op.index ?? "end"}]`;
    case "setTests":
      return `setTests ${op.module ?? "main"} (${op.tests?.length ?? 0})`;
    default:
      return `${op.op} ${(op as { name?: string }).name ?? ""}`.trim();
  }
}

function diff(before: Merged | undefined, after: Merged): Changes {
  const out: Changes = { added: [], changed: [], removed: [] };
  const defOf = (m: Merged, n: string) => {
    const o = m.owner.get(n);
    return o ? JSON.stringify((m[`${o.kind}s` as "inputs"] as Record<string, unknown>)[n]) : undefined;
  };
  for (const n of after.owner.keys()) {
    if (!before?.owner.has(n)) out.added.push(n);
    else if (defOf(before, n) !== defOf(after, n)) out.changed.push(n);
  }
  for (const n of before?.owner.keys() ?? []) if (!after.owner.has(n)) out.removed.push(n);
  return out;
}

/* ── The engine ── */

interface EventRecord {
  name: string;
  data: FeelValue;
  actor: Actor;
  userActivation: boolean;
  internal: boolean;
  cause?: number;
  /** Runs when the event is taken, before rules (a call's result is written here, inside the step). */
  apply?: (seq: number) => void;
}
interface Ctx {
  event: EventRecord | null;
  actor: Actor;
  cause?: number;
  owner: string;
  path: string;
}
interface Running {
  id: number;
  fn: string;
  key: string;
  startedAt: number;
  abort: () => void;
  timer?: unknown;
}

export class DecisionEngine {
  private o: EngineOptions;
  private now: () => number;
  private timers: Timers;
  private base: Base;
  private limit: number;
  private fns: EngineOptions["functions"];

  private modules = new Map<string, DecisionGraph>();
  private m: Merged = merge(new Map());
  private s: Structure = analyse(this.m);
  private dependents = new Map<string, Set<string>>();
  private watched = new Set<string>();
  private rev = 0;
  private comp: Computer;

  private values = new Map<string, FeelValue>();
  private inputCache = new Map<string, FeelValue>();
  private states = new Map<string, string>();
  private snapshot = new Map<string, FeelValue>();
  private touched = new Set<string>();
  private toEnter: string[] = [];

  private external: EventRecord[] = [];
  private internal: EventRecord[] = [];
  private running = false;
  private stepNo = 0;
  private stepActor: Actor = "app";
  private stepCause: number | undefined;
  /** A user gesture's activation lasts for the step it started (its internal events), never into later async ones. */
  private stepActivation = false;

  private entries: JournalEntry[] = [];
  private seq = 0;
  private notifiedSeq = 0;
  private listeners = new Set<() => void>();
  private ver = 0;
  private active = new Set<string>();
  private lastActive: string[] = [];

  private sends = new Map<string, { handle: unknown; event: string; dueAt: number }>();
  private sendSeq = 0;
  private calls = new Map<number, Running>();
  private queues = new Map<string, (() => void)[]>();
  private callSeq = 0;
  private disposed = false;

  constructor(options: EngineOptions = {}) {
    this.o = options;
    this.now = options.now ?? (() => Date.now());
    this.timers = options.timers ?? defaultTimers;
    this.limit = options.journalLimit ?? 1000;
    this.fns = options.functions;
    this.base = { today: todayFrom(this.now), locale: options.locale };
    this.comp = this.computer();
    const modules = options.modules ?? (options.graph ? { main: options.graph } : {});
    const ops: Operation[] = Object.entries(modules).map(([module, graph]) => ({ op: "define", module, graph }));
    if (ops.length) {
      const r = this.apply(ops, { actor: "app" });
      if (!r.ok) {
        const lines = [...(r.problems ?? []).map((p) => `${p.path}: ${p.message}`), ...(r.failures ?? []).map((f) => `test ${f.test}: ${f.name} expected ${JSON.stringify(f.expected)}, got ${JSON.stringify(f.actual)}`)];
        throw new Error(`The decision graph is not valid:\n${lines.join("\n")}`);
      }
    }
  }

  /* Reading */

  get revision() {
    return this.rev;
  }
  /** Increases whenever anything observable changes (for useSyncExternalStore). */
  get version() {
    return this.ver;
  }
  /** The live modules (always valid: a change with problems is never applied). */
  graph(): Record<string, DecisionGraph> {
    return Object.fromEntries([...this.modules].map(([k, v]) => [k, clone(v)]));
  }
  names(): Map<string, { module: string; kind: Kind }> {
    return new Map(this.m.owner);
  }
  /** The current value of an input, decision or machine, as JSON; undefined for unknown names. */
  get(name: string): unknown {
    const v = this.comp.value(name);
    return v === undefined ? undefined : fromFeel(v);
  }
  /** Evaluates names with some inputs replaced, without changing anything (what-if, list items, agent simulations). */
  evaluate(names: string | string[], options: { inputs?: Record<string, unknown>; actor?: Actor } = {}): Record<string, unknown> {
    const comp = this.scoped(options.inputs);
    const out: Record<string, unknown> = {};
    for (const n of arr(names)) {
      const v = comp.value(n);
      out[n] = v === undefined ? undefined : fromFeel(v);
    }
    if (options.actor) this.record({ kind: "read", actor: options.actor, name: arr(names).join(", "), status: "evaluate", data: { inputs: options.inputs, result: out } });
    return out;
  }
  /** Why a name has its value: the decision tree down to the inputs, with table rules that matched. */
  explain(name: string, options: { inputs?: Record<string, unknown>; actor?: Actor } = {}): Explanation | undefined {
    if (!this.m.owner.has(name)) return undefined;
    const comp = this.scoped(options.inputs);
    const seen = new Set<string>();
    const build = (n: string, depth: number): Explanation => {
      const owner = this.m.owner.get(n)!;
      const value = owner.kind === "rule" ? null : fromFeel(comp.value(n) ?? null);
      if (seen.has(n) || depth > 25) return { name: n, kind: owner.kind, value, requires: [], repeated: true };
      seen.add(n);
      if (owner.kind === "input") {
        const d = this.m.inputs[n];
        return { name: n, kind: "input", value, ...(d.type ? { type: d.type } : {}), ...(d.source ? { source: d.source } : {}), ...(d.description ? { description: d.description } : {}), requires: [] };
      }
      if (owner.kind === "machine") {
        const d = this.m.machines[n];
        return { name: n, kind: "machine", value, states: Object.keys(d.states), ...(d.description ? { description: d.description } : {}), requires: [] };
      }
      if (owner.kind === "rule") {
        const d = this.m.rules[n];
        return {
          name: n,
          kind: "rule",
          value: null,
          ...(d.description ? { description: d.description } : {}),
          rule: { on: arr(d.on), ...(d.when ? { when: d.when } : {}), sets: [...(this.s.sets.get(n) ?? [])], calls: [...(this.s.calls.get(n) ?? [])] },
          requires: [...(this.s.reads.get(n) ?? []), ...(this.s.watches.get(n) ?? [])].filter((x) => this.m.owner.has(x)).map((x) => build(x, depth + 1)),
        };
      }
      const d = this.m.decisions[n];
      const c = comp.decision(n);
      const e: Explanation = { name: n, kind: "decision", value, ...(d.type ? { type: d.type } : {}), ...(d.description ? { description: d.description } : {}), requires: [] };
      if ("expression" in c.how) e.expression = c.how.expression;
      else if ("table" in c.how) {
        const t = c.how.table;
        e.table = {
          hitPolicy: t.hitPolicy,
          inputs: t.inputs.map((x, i) => ({ expression: x.expression, ...(d.table!.inputs[i]?.label ? { label: d.table!.inputs[i].label } : {}), value: fromFeel(x.value) })),
          outputs: d.table!.outputs.map((o) => o.name),
          rules: t.rules.map((r) => ({
            index: r.index,
            when: d.table!.rules[r.index].when,
            then: d.table!.rules[r.index].then,
            ...(r.annotation ? { annotation: r.annotation } : {}),
            entries: r.entries,
            matched: r.matched,
            ...(r.matched ? { output: fromFeel(r.output ?? null) } : {}),
          })),
          hits: t.hits,
          usedDefault: t.usedDefault,
          ...(t.error ? { error: t.error } : {}),
        };
      } else {
        e.context = c.how.context.map((x) => ({ name: x.name, expression: x.expression, value: fromFeel(x.value) }));
        if (c.how.result) e.result = c.how.result;
      }
      if (c.warnings.length) e.warnings = c.warnings;
      e.requires = [...(this.s.requires.get(n) ?? [])].map((x) => build(x, depth + 1));
      return e;
    };
    const out = build(name, 0);
    if (options.actor) this.record({ kind: "read", actor: options.actor, name, status: "explain", data: options.inputs ? { inputs: options.inputs } : undefined });
    return out;
  }
  inspect(options: { actor?: Actor } = {}): Inspection {
    const mod = (n: string) => this.m.owner.get(n)?.module ?? "main";
    const out: Inspection = {
      revision: this.rev,
      modules: this.graph(),
      inputs: {},
      decisions: {},
      rules: {},
      machines: {},
      pending: {
        sends: [...this.sends].map(([id, s]) => ({ id, event: s.event, dueAt: s.dueAt })),
        calls: [...this.calls.values()].map((c) => ({ id: c.id, function: c.fn, key: c.key, startedAt: c.startedAt })),
      },
      lastSeq: this.seq,
    };
    for (const [n, d] of Object.entries(this.m.inputs)) out.inputs[n] = { value: this.get(n), ...(d.type ? { type: d.type } : {}), ...(d.source ? { source: d.source } : {}), module: mod(n) };
    for (const n of Object.keys(this.m.decisions)) {
      const c = this.comp.decision(n);
      out.decisions[n] = { value: fromFeel(c.value), requires: [...(this.s.requires.get(n) ?? [])], module: mod(n), ...(c.warnings.length ? { warnings: c.warnings } : {}) };
    }
    for (const [n, d] of Object.entries(this.m.rules))
      out.rules[n] = { on: arr(d.on), reads: [...(this.s.reads.get(n) ?? [])], sets: [...(this.s.sets.get(n) ?? [])], calls: [...(this.s.calls.get(n) ?? [])], module: mod(n) };
    for (const [n, d] of Object.entries(this.m.machines)) out.machines[n] = { state: this.states.get(n) ?? d.initial, states: Object.keys(d.states), module: mod(n) };
    if (options.actor) this.record({ kind: "read", actor: options.actor, name: "graph", status: "inspect" });
    return out;
  }
  /** The graph as nodes and edges in layers, with live values and what took part in the latest run. */
  view(): LiveView {
    const values: Record<string, unknown> = {};
    for (const n of this.m.owner.keys()) if (this.m.owner.get(n)!.kind !== "rule") values[n] = this.get(n);
    return { ...graphView(this.m, this.s), revision: this.rev, values, active: this.lastActive };
  }
  /** Journal entries after `since` (a seq), oldest first. */
  journal(since = 0): JournalEntry[] {
    return since ? this.entries.filter((e) => e.seq > since) : [...this.entries];
  }
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }
  /** Runs the embedded tests against the live graph. */
  test(): TestFailure[] {
    return runTests(this.m, this.base);
  }

  /* Changing */

  /** Applies operations atomically: on any problem, failing test or stale baseRevision nothing changes. */
  apply(ops: Operation[], options: { baseRevision?: number; actor?: Actor } = {}): ApplyResult {
    const actor = options.actor ?? "app";
    const list = Array.isArray(ops) ? ops : [];
    const summary = list.map((op) => (op && typeof op === "object" ? describeOp(op) : "?"));
    const reject = (r: Extract<ApplyResult, { ok: false }>, message: string) => {
      this.record({ kind: "rejected", actor, name: `revision ${this.rev}`, message, data: { ops: summary, ...(r.problems ? { problems: r.problems } : {}), ...(r.failures ? { failures: r.failures } : {}) } });
      return r;
    };
    if (options.baseRevision !== undefined && options.baseRevision !== this.rev) {
      const message = `baseRevision ${options.baseRevision} is not the current revision ${this.rev}. Read the graph again (inspect) and retry.`;
      return reject({ ok: false, revision: this.rev, conflict: true, problems: [{ path: "baseRevision", message }] }, message);
    }
    if (!list.length) return reject({ ok: false, revision: this.rev, problems: [{ path: "ops", message: "No operations." }] }, "No operations.");
    const next = new Map([...this.modules].map(([k, v]) => [k, clone(v)]));
    const problems: Problem[] = [];
    list.forEach((op, i) => applyOp(next, op, `ops[${i}]`, problems));
    for (const [k, v] of next) if (!Object.keys(v).length) next.delete(k);
    const merged = merge(next, problems);
    const structure = analyse(merged, problems);
    if (problems.length) return reject({ ok: false, revision: this.rev, problems }, `${problems.length} problem(s): ${problems[0].path}: ${problems[0].message}`);
    const failures = runTests(merged, this.base);
    if (failures.length) return reject({ ok: false, revision: this.rev, failures }, `${failures.length} test(s) failed: ${failures[0].test} expects ${failures[0].name} = ${JSON.stringify(failures[0].expected)}, got ${JSON.stringify(failures[0].actual)}.`);
    const changes = diff(this.m, merged);
    this.commit(next, merged, structure);
    const seq = this.record({ kind: "patch", actor, name: `revision ${this.rev}`, data: { revision: this.rev, ops: summary, ...changes } }, false);
    for (const n of [...changes.added, ...changes.changed, ...changes.removed]) this.active.add(n);
    this.run(actor, seq);
    return { ok: true, revision: this.rev, ...changes };
  }

  /** Sets an input (from the app, the user or the agent). Returns the problem when the value is refused. */
  set(name: string, value: unknown, options: { actor?: Actor } = {}): Problem | null {
    if (!has(this.m.inputs, name)) return { path: name, message: `"${name}" is not an input.` };
    const actor = options.actor ?? "app";
    const problem = this.writeInput(name, coerce(value, this.m.inputs[name].type), actor, undefined);
    if (problem) this.record({ kind: "error", actor, name, message: problem.message });
    else this.run(actor);
    return problem;
  }

  /** Queues an external event and runs it to completion (unless a run is in progress; then it runs after). */
  send(name: string, data?: unknown, options: { actor?: Actor; userActivation?: boolean } = {}) {
    if (this.disposed) return;
    const actor = options.actor ?? "app";
    this.external.push({ name, data: toFeel(data ?? null), actor, userActivation: !!options.userActivation, internal: false });
    this.run(actor);
  }

  /** The host's data changed (A2UI: data model paths). Inputs whose source is at, above or below a path are re-read. */
  dataChanged(paths?: string[], options: { actor?: Actor } = {}) {
    const actor = options.actor ?? "user";
    let first: number | undefined;
    for (const [name, def] of Object.entries(this.m.inputs)) {
      if (!def.source) continue;
      const s = def.source;
      if (paths && !paths.some((p) => p === s || s.startsWith(`${p}/`) || p.startsWith(`${s}/`) || p === "" || p === "/")) continue;
      const before = this.inputCache.has(name) ? this.inputCache.get(name)! : this.snapshot.get(name);
      this.invalidate(name);
      const after = this.inputValue(name);
      if (before !== undefined && equal(before, after) === true) continue;
      // The first changed input is the cause of the rest and of everything the run does, so a viewer can follow the chain.
      const seq = this.record({ kind: "set", actor, name, from: before === undefined ? undefined : fromFeel(before), to: fromFeel(after), cause: first, data: { source: s } }, false);
      first ??= seq;
      this.active.add(name);
    }
    if (this.touched.size) this.run(actor, first);
  }

  setFunctions(functions: EngineOptions["functions"]) {
    this.fns = functions;
  }

  /** Stops timers and running calls; the engine does nothing afterwards. */
  dispose() {
    this.disposed = true;
    for (const s of this.sends.values()) this.timers.clear(s.handle);
    this.sends.clear();
    for (const c of this.calls.values()) c.abort();
    this.calls.clear();
    this.queues.clear();
    this.listeners.clear();
  }

  /* Internals */

  private computer() {
    return new Computer(this.m, (n) => this.inputValue(n), (n) => this.states.get(n) ?? this.m.machines[n]?.initial ?? null, this.base);
  }
  private scoped(inputs?: Record<string, unknown>): Computer {
    if (!inputs || !Object.keys(inputs).length) return this.comp;
    const over = new Map(Object.entries(inputs).filter(([k]) => has(this.m.inputs, k)).map(([k, v]) => [k, coerce(v, this.m.inputs[k].type)]));
    return new Computer(this.m, (n) => (over.has(n) ? over.get(n)! : this.inputValue(n)), (n) => this.states.get(n) ?? null, this.base);
  }

  private commit(next: Map<string, DecisionGraph>, merged: Merged, structure: Structure) {
    this.modules = next;
    this.m = merged;
    this.s = structure;
    this.rev++;
    this.dependents = new Map();
    for (const [n, deps] of structure.requires) for (const d of deps) {
      if (!this.dependents.has(d)) this.dependents.set(d, new Set());
      this.dependents.get(d)!.add(n);
    }
    this.watched = new Set([...structure.watches.values()].flatMap((w) => [...w]));
    this.comp = this.computer();
    this.inputCache.clear();
    for (const k of [...this.values.keys()]) if (!has(merged.inputs, k)) this.values.delete(k);
    for (const k of [...this.snapshot.keys()]) if (!merged.owner.has(k)) this.snapshot.delete(k);
    for (const k of [...this.states.keys()]) if (!has(merged.machines, k)) this.states.delete(k);
    for (const [name, def] of Object.entries(merged.machines)) {
      const cur = this.states.get(name);
      if (cur === undefined || !has(def.states, cur)) {
        this.states.set(name, def.initial);
        this.toEnter.push(name);
      }
    }
    for (const n of merged.owner.keys()) this.touched.add(n);
  }

  private inputValue(name: string): FeelValue {
    if (this.inputCache.has(name)) return this.inputCache.get(name)!;
    const def = this.m.inputs[name];
    let v: FeelValue;
    if (this.values.has(name)) v = this.values.get(name)!;
    else if (def.source && this.o.read) {
      const raw = this.o.read(def.source);
      v = raw === undefined ? coerce(def.default, def.type) : coerce(raw, def.type);
    } else v = coerce(def.default, def.type);
    this.inputCache.set(name, v);
    return v;
  }

  private invalidate(name: string) {
    const seen = new Set<string>();
    const visit = (n: string) => {
      if (seen.has(n)) return;
      seen.add(n);
      this.touched.add(n);
      this.inputCache.delete(n);
      this.comp.cache.delete(n);
      for (const d of this.dependents.get(n) ?? []) visit(d);
    };
    visit(name);
  }

  private writeInput(name: string, raw: FeelValue, actor: Actor, cause: number | undefined, by?: string): Problem | null {
    const def = this.m.inputs[name];
    let v = raw;
    if (def.type === "date" && typeof v === "string") v = parseDate(v);
    if (!typeOk(v, def.type)) return { path: `inputs.${name}`, message: `"${name}" is a ${def.type}; ${JSON.stringify(fromFeel(v))} is a ${kindOf(v)}.` };
    if (def.allowed && v !== null && testInput(parseUnaryTests(def.allowed), v, this.comp.env()) !== true)
      return { path: `inputs.${name}`, message: `${JSON.stringify(fromFeel(v))} is not allowed for "${name}" (${def.allowed}).` };
    const from = this.inputValue(name);
    if (equal(from, v) === true) return null;
    this.invalidate(name);
    this.inputCache.set(name, v);
    if (def.source && this.o.write) this.o.write(def.source, fromFeel(v));
    else this.values.set(name, v);
    this.inputCache.set(name, v);
    this.record({ kind: "set", actor, name, from: fromFeel(from), to: fromFeel(v), cause, ...(by ? { data: { by } } : {}) }, false);
    this.active.add(name);
    return null;
  }

  private record(e: Omit<JournalEntry, "seq" | "at" | "step">, flush = true): number {
    const entry = { seq: ++this.seq, at: this.now(), step: this.stepNo, ...e } as JournalEntry;
    for (const k of Object.keys(entry) as (keyof JournalEntry)[]) if (entry[k] === undefined) delete entry[k];
    this.entries.push(entry);
    if (this.entries.length > this.limit) this.entries.splice(0, this.entries.length - this.limit);
    if (flush && !this.running) this.flush();
    return entry.seq;
  }
  private flush() {
    if (this.running || this.seq === this.notifiedSeq) return;
    this.notifiedSeq = this.seq;
    this.ver++;
    if (this.active.size) {
      this.lastActive = [...this.active];
      this.active.clear();
    }
    for (const l of [...this.listeners]) l();
  }

  private run(actor: Actor, cause?: number) {
    if (this.running || this.disposed) return;
    this.running = true;
    try {
      this.stepActor = actor;
      this.stepCause = cause;
      if (this.touched.size || this.toEnter.length) this.macrostep(null);
      while (this.external.length) this.macrostep(this.external.shift()!);
    } finally {
      this.running = false;
    }
    this.flush();
  }

  private macrostep(ev: EventRecord | null) {
    this.stepNo++;
    this.stepActivation = ev?.userActivation ?? false;
    if (ev) {
      this.stepActor = ev.actor;
      this.stepCause = undefined;
    }
    const ctx: Ctx = { event: null, actor: this.stepActor, cause: this.stepCause, owner: "", path: "" };
    for (const name of this.toEnter.splice(0)) {
      const state = this.states.get(name)!;
      this.record({ kind: "transition", actor: ctx.actor, name, to: state, cause: ctx.cause, status: "initial" }, false);
      this.active.add(name);
      this.exec(this.m.machines[name].states[state]?.entry, { ...ctx, owner: name, path: `machines.${name}.states.${state}.entry` });
    }
    if (ev) this.microstep(ev);
    let n = 0;
    for (;;) {
      if (++n > MAX_MICROSTEPS) {
        this.internal.length = 0;
        this.record({ kind: "error", actor: this.stepActor, name: "engine", message: `Stopped after ${MAX_MICROSTEPS} steps in one run: rules or machines keep triggering each other.` }, false);
        this.detectChanges(false);
        break;
      }
      this.detectChanges(true);
      if (this.eventless()) continue;
      const next = this.internal.shift();
      if (!next) break;
      this.microstep(next);
    }
  }

  private detectChanges(raise: boolean) {
    if (!this.touched.size) return;
    const order = new Map(this.s.order.map((n, i) => [n, i]));
    const names = [...this.touched].sort((a, b) => (order.get(a) ?? -1) - (order.get(b) ?? -1));
    this.touched.clear();
    for (const n of names) {
      const owner = this.m.owner.get(n);
      if (!owner || owner.kind === "rule") continue;
      const now = this.comp.value(n) ?? null;
      const before = this.snapshot.get(n);
      if (before !== undefined && equal(before, now) === true) continue;
      this.snapshot.set(n, now);
      if (owner.kind === "decision") {
        const w = this.comp.decision(n).warnings;
        this.record({ kind: "decision", actor: this.stepActor, name: n, ...(before !== undefined ? { from: fromFeel(before) } : {}), to: fromFeel(now), cause: this.stepCause, ...(w.length ? { message: w.join(" ") } : {}) }, false);
        this.active.add(n);
      }
      if (raise && before !== undefined && this.watched.has(n))
        this.internal.push({ name: `changed.${n}`, data: { from: before, to: now }, actor: this.stepActor, userActivation: this.stepActivation, internal: true, cause: this.stepCause });
    }
  }

  private eventValue(ev: EventRecord | null): FeelValue | undefined {
    return ev ? { name: ev.name, data: ev.data, actor: ev.actor } : undefined;
  }

  private guard(src: string, ev: EventRecord | null, path: string, ctx: Ctx): boolean {
    try {
      return evaluateNode(parseExpression(src), this.comp.env(undefined, undefined, this.eventValue(ev))) === true;
    } catch (e) {
      this.fail((e as Error).message, path, ctx);
      return false;
    }
  }

  private microstep(ev: EventRecord) {
    const seq = this.record({ kind: "event", actor: ev.actor, name: ev.name, ...(ev.data !== null ? { data: fromFeel(ev.data) } : {}), status: ev.internal ? "internal" : "external", cause: ev.cause }, false);
    this.stepCause = seq;
    const ctx: Ctx = { event: ev, actor: ev.actor, cause: seq, owner: "", path: "" };
    ev.apply?.(seq);
    // Selection first (against the state as it is), execution after: SCXML microstep semantics.
    const rules: string[] = [];
    for (const [name, rule] of Object.entries(this.m.rules)) {
      if (!arr(rule.on).some((d) => matchesEvent(d, ev.name))) continue;
      if (rule.when !== undefined && !this.guard(rule.when, ev, `rules.${name}.when`, { ...ctx, owner: name })) continue;
      rules.push(name);
    }
    const taken: [string, Transition, string][] = [];
    for (const [name, machine] of Object.entries(this.m.machines)) {
      const state = this.states.get(name)!;
      const def = machine.states[state];
      for (const [desc, t] of Object.entries(def?.on ?? {})) {
        if (!matchesEvent(desc, ev.name)) continue;
        const list = arr(t);
        const i = list.findIndex((x, j) => x.when === undefined || this.guard(x.when, ev, `machines.${name}.states.${state}.on.${desc}[${j}].when`, { ...ctx, owner: name }));
        if (i >= 0) {
          taken.push([name, list[i], `machines.${name}.states.${state}.on.${desc}[${i}]`]);
          break;
        }
      }
    }
    for (const r of rules) {
      this.record({ kind: "rule", actor: ev.actor, name: r, cause: seq }, false);
      this.active.add(r);
      this.exec(this.m.rules[r].do, { ...ctx, owner: r, path: `rules.${r}.do` });
    }
    for (const [name, t, path] of taken) this.take(name, t, path, { ...ctx, owner: name });
  }

  private take(machine: string, t: Transition, path: string, ctx: Ctx) {
    const def = this.m.machines[machine];
    const from = this.states.get(machine)!;
    if (t.target !== undefined) this.exec(def.states[from]?.exit, { ...ctx, path: `machines.${machine}.states.${from}.exit` });
    this.exec(t.do, { ...ctx, path: `${path}.do` });
    if (t.target === undefined) return;
    this.states.set(machine, t.target);
    this.invalidate(machine);
    this.record({ kind: "transition", actor: ctx.actor, name: machine, from, to: t.target, cause: ctx.cause }, false);
    this.active.add(machine);
    const target = def.states[t.target];
    this.exec(target?.entry, { ...ctx, path: `machines.${machine}.states.${t.target}.entry` });
    if (target?.final) this.internal.push({ name: `done.state.${machine}`, data: { state: t.target }, actor: ctx.actor, userActivation: this.stepActivation, internal: true, cause: ctx.cause });
  }

  private eventless(): boolean {
    for (const [name, machine] of Object.entries(this.m.machines)) {
      const state = this.states.get(name)!;
      const list = machine.states[state]?.always ?? [];
      const ctx: Ctx = { event: null, actor: this.stepActor, cause: this.stepCause, owner: name, path: "" };
      const i = list.findIndex((x, j) => x.when === undefined || this.guard(x.when, null, `machines.${name}.states.${state}.always[${j}].when`, ctx));
      if (i >= 0) {
        this.take(name, list[i], `machines.${name}.states.${state}.always[${i}]`, ctx);
        return true;
      }
    }
    return false;
  }

  private fail(message: string, path: string, ctx: Ctx) {
    this.record({ kind: "error", actor: ctx.actor, name: ctx.owner || "engine", message, cause: ctx.cause, data: { path } }, false);
    this.internal.push({ name: "error.execution", data: { message, path }, actor: ctx.actor, userActivation: this.stepActivation, internal: true, cause: ctx.cause });
  }

  private evalIn(src: string, ctx: Ctx, path: string): FeelValue {
    const warnings: string[] = [];
    const v = evaluateNode(parseExpression(src), this.comp.env(undefined, (w) => warnings.push(w), this.eventValue(ctx.event)));
    if (warnings.length) this.record({ kind: "log", actor: ctx.actor, name: ctx.owner, status: "warning", message: `${path}: ${warnings.join(" ")}`, cause: ctx.cause }, false);
    return v;
  }
  private evalArgs(args: FeelArgs | undefined, ctx: Ctx, path: string): FeelValue {
    if (!args) return null;
    return Object.fromEntries(Object.entries(args).map(([k, src]) => [k, this.evalIn(src, ctx, `${path}.${k}`)]));
  }

  /** Runs effects in order; false when one failed (the rest of the block is skipped, SCXML §4). */
  private exec(effects: Effect[] | undefined, ctx: Ctx): boolean {
    for (const [i, e] of (effects ?? []).entries()) {
      const path = `${ctx.path}[${i}]`;
      try {
        if (!this.effect(e, ctx, path)) return false;
      } catch (err) {
        this.fail((err as Error).message, path, ctx);
        return false;
      }
    }
    return true;
  }

  private effect(e: Effect, ctx: Ctx, path: string): boolean {
    if ("set" in e) {
      const problem = this.writeInput(e.set, this.evalIn(e.to, ctx, `${path}.to`), ctx.actor, ctx.cause, ctx.owner);
      if (problem) this.fail(problem.message, path, ctx);
      return !problem;
    }
    if ("raise" in e) {
      this.internal.push({ name: e.raise, data: this.evalArgs(e.data, ctx, `${path}.data`), actor: ctx.actor, userActivation: this.stepActivation, internal: true, cause: ctx.cause });
      return true;
    }
    if ("send" in e) {
      const ev: EventRecord = { name: e.send, data: this.evalArgs(e.data, ctx, `${path}.data`), actor: ctx.actor, userActivation: false, internal: false, cause: ctx.cause };
      const delay = e.delayMs ?? 0;
      if (delay <= 0) {
        this.external.push(ev);
        return true;
      }
      const id = e.id ?? `send-${++this.sendSeq}`;
      const prev = this.sends.get(id);
      if (prev) this.timers.clear(prev.handle);
      const handle = this.timers.set(() => {
        this.sends.delete(id);
        if (this.disposed) return;
        this.external.push(ev);
        this.run(ev.actor);
      }, delay);
      this.sends.set(id, { handle, event: e.send, dueAt: this.now() + delay });
      this.record({ kind: "send", actor: ctx.actor, name: e.send, cause: ctx.cause, data: { id, delayMs: delay }, ...(prev ? { message: `Replaced the pending send "${id}".` } : {}) }, false);
      return true;
    }
    if ("cancel" in e) {
      const s = this.sends.get(e.cancel);
      if (s) {
        this.timers.clear(s.handle);
        this.sends.delete(e.cancel);
      }
      this.record({ kind: "cancel", actor: ctx.actor, name: e.cancel, cause: ctx.cause, status: s ? "cancelled" : "none" }, false);
      return true;
    }
    if ("call" in e) return this.call(e, ctx, path);
    if ("if" in e) return this.evalIn(e.if, ctx, `${path}.if`) === true ? this.exec(e.then, { ...ctx, path: `${path}.then` }) : this.exec(e.else, { ...ctx, path: `${path}.else` });
    if ("log" in e) {
      const v = this.evalIn(e.log, ctx, `${path}.log`);
      this.record({ kind: "log", actor: ctx.actor, name: ctx.owner, message: typeof v === "string" ? v : JSON.stringify(fromFeel(v)), cause: ctx.cause }, false);
      return true;
    }
    this.fail("Unknown effect.", path, ctx);
    return false;
  }

  private lookupFunction(name: string): HostFunction | undefined {
    const f = this.fns;
    if (!f) return undefined;
    return typeof f === "function" ? f(name) : has(f, name) ? f[name] : undefined;
  }

  private call(e: Extract<Effect, { call: string }>, ctx: Ctx, path: string): boolean {
    const fn = this.lookupFunction(e.call);
    if (!fn) {
      this.fail(`Unknown function "${e.call}". The app has not registered it.`, path, ctx);
      return false;
    }
    const args = (fromFeel(this.evalArgs(e.args, ctx, `${path}.args`)) ?? {}) as Record<string, unknown>;
    const key = e.key ?? e.call;
    const policy = e.concurrency ?? "switch";
    const busy = [...this.calls.values()].filter((c) => c.key === key);
    const base = { kind: "call" as const, actor: ctx.actor, name: e.call, cause: ctx.cause };
    const event: EventInfo = { name: ctx.event?.name ?? "", data: fromFeel(ctx.event?.data ?? null), actor: ctx.actor, userActivation: !!ctx.event?.userActivation };
    const start = () => this.startCall(fn, e, key, args, event, ctx);
    if (busy.length && policy === "drop") {
      this.record({ ...base, status: "dropped", data: { key, args }, message: `A call with key "${key}" is still running.` }, false);
      return true;
    }
    if (busy.length && policy === "queue") {
      if (!this.queues.has(key)) this.queues.set(key, []);
      this.queues.get(key)!.push(start);
      this.record({ ...base, status: "queued", data: { key, args } }, false);
      return true;
    }
    if (policy === "switch")
      for (const c of busy) {
        this.stop(c);
        this.record({ ...base, name: c.fn, status: "cancelled", data: { id: c.id, key }, message: "A newer call with the same key replaced it." }, false);
      }
    start();
    return true;
  }

  private stop(c: Running) {
    this.calls.delete(c.id);
    if (c.timer !== undefined) this.timers.clear(c.timer);
    c.abort();
  }

  private startCall(fn: HostFunction, e: Extract<Effect, { call: string }>, key: string, args: Record<string, unknown>, event: EventInfo, ctx: Ctx) {
    const id = ++this.callSeq;
    const ctrl = makeController();
    const running: Running = { id, fn: e.call, key, startedAt: this.now(), abort: () => ctrl.abort() };
    this.calls.set(id, running);
    // Everything that follows from this call (its result, its done or error event) points back to the start.
    const started = this.record({ kind: "call", actor: ctx.actor, name: e.call, cause: ctx.cause, status: "started", data: { id, key, args } }, false);
    this.active.add(`fn:${e.call}`);
    const actor = ctx.actor;
    const finish = (outcome: { ok: true; value: unknown } | { ok: false; message: string; status: "error" | "timeout" }) => {
      if (this.disposed) return;
      if (!this.calls.has(id)) {
        this.record({ kind: "call", actor, name: e.call, cause: started, status: "stale", data: { id, key }, message: "The result came after the call was replaced, cancelled or timed out, so it was dropped." });
        return;
      }
      this.calls.delete(id);
      if (running.timer !== undefined) this.timers.clear(running.timer);
      if (outcome.ok) {
        const value = toFeel(outcome.value);
        this.record({ kind: "call", actor, name: e.call, cause: started, status: "done", data: { id, key, result: fromFeel(value) } }, false);
        this.external.push({
          name: e.done ?? `done.call.${key}`,
          data: { result: value, id },
          actor,
          userActivation: false,
          internal: false,
          cause: started,
          apply: e.result
            ? (seq) => {
                const p = this.writeInput(e.result!, value, actor, seq, e.call);
                if (p) this.fail(p.message, `call ${e.call} result`, { event: null, actor, cause: seq, owner: e.call, path: "" });
              }
            : undefined,
        });
      } else {
        this.record({ kind: "call", actor, name: e.call, cause: started, status: outcome.status, data: { id, key }, message: outcome.message }, false);
        this.external.push({ name: e.error ?? `error.call.${key}`, data: { message: outcome.message, id }, actor, userActivation: false, internal: false, cause: started });
      }
      const queued = this.queues.get(key);
      if (queued?.length && ![...this.calls.values()].some((c) => c.key === key)) queued.shift()!();
      this.run(actor);
      this.flush();
    };
    if (e.timeoutMs)
      running.timer = this.timers.set(() => {
        if (!this.calls.has(id)) return;
        ctrl.abort();
        finish({ ok: false, message: `Timed out after ${e.timeoutMs} ms.`, status: "timeout" });
        this.calls.delete(id);
      }, e.timeoutMs);
    let result: unknown;
    try {
      result = fn(args, { signal: ctrl.signal, event, key });
    } catch (err) {
      // A synchronous refusal (wrong arguments, not allowed now) is journaled at once; its error event runs right
      // after the current event, still in this run.
      finish({ ok: false, message: err instanceof Error ? err.message : String(err), status: "error" });
      return;
    }
    Promise.resolve(result).then(
      (value) => finish({ ok: true, value }),
      (err: unknown) => finish({ ok: false, message: err instanceof Error ? err.message : String(err), status: "error" }),
    );
  }
}
