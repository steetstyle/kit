// Checks a decision graph and works out its structure: which names each decision, rule and machine reads (DMN
// information requirements, found from the FEEL), the order decisions depend on each other in, cycles, and a
// layered view for drawing the graph. Every problem comes back with a path, so an agent can fix exactly that part.
import { BUILTIN_NAMES, FeelSyntaxError, freeNames, parseExpression, parseUnaryTests, unaryTestNames, type Node } from "./feel.ts";
import type { DecisionDef, DecisionGraph, Effect, InputDef, Kind, MachineDef, Problem, RuleDef, TestCase, Transition, ValueType } from "./types.ts";

export interface Merged {
  inputs: Record<string, InputDef>;
  decisions: Record<string, DecisionDef>;
  rules: Record<string, RuleDef>;
  machines: Record<string, MachineDef>;
  tests: { module: string; test: TestCase }[];
  /** name → module and kind */
  owner: Map<string, { module: string; kind: Kind }>;
}

const NAME = /^[\p{L}_][\p{L}\p{N}_]*$/u;
const RESERVED = new Set(["event", "item", "partial", "and", "or", "if", "then", "else", "for", "in", "return", "some", "every", "satisfies", "between", "true", "false", "null", "not"]);
const EVENT = /^(\*|[\p{L}\p{N}_-]+(\.[\p{L}\p{N}_-]+)*(\.\*)?)$/u;
const TYPES: ValueType[] = ["string", "number", "boolean", "date", "list", "context", "any"];
const POLICIES = ["UNIQUE", "ANY", "PRIORITY", "FIRST", "RULE ORDER", "OUTPUT ORDER", "COLLECT"];
const AGGREGATIONS = ["SUM", "MIN", "MAX", "COUNT"];
const CONCURRENCY = ["switch", "queue", "drop", "parallel"];
const KINDS: [Kind, keyof DecisionGraph][] = [
  ["input", "inputs"],
  ["decision", "decisions"],
  ["rule", "rules"],
  ["machine", "machines"],
];

export function merge(modules: ReadonlyMap<string, DecisionGraph>, problems: Problem[] = []): Merged {
  const m: Merged = { inputs: {}, decisions: {}, rules: {}, machines: {}, tests: [], owner: new Map() };
  for (const [module, g] of modules) {
    for (const [kind, key] of KINDS) {
      for (const [name, def] of Object.entries((g[key] as Record<string, unknown> | undefined) ?? {})) {
        const prev = m.owner.get(name);
        if (prev) {
          problems.push({ path: `${module}.${key}.${name}`, message: `"${name}" is already a${prev.kind === "input" ? "n" : ""} ${prev.kind} in module "${prev.module}". Names are unique across the graph.` });
          continue;
        }
        m.owner.set(name, { module, kind });
        (m[key as "inputs"] as Record<string, unknown>)[name] = def;
      }
    }
    for (const test of g.tests ?? []) m.tests.push({ module, test });
  }
  return m;
}

/** FEEL that failed to parse, as a problem; the parsed node otherwise. */
function parse(src: unknown, path: string, problems: Problem[]): Node | null {
  if (typeof src !== "string" || !src.trim()) {
    problems.push({ path, message: "Needs a FEEL expression (a string)." });
    return null;
  }
  try {
    return parseExpression(src);
  } catch (e) {
    problems.push({ path, message: e instanceof FeelSyntaxError ? `FEEL: ${e.message}` : String(e) });
    return null;
  }
}

/** Names each part reads, for requirements, the drawing and the unknown-name check. */
export interface Structure {
  /** decision → names it reads (inputs, decisions, machines) */
  requires: Map<string, Set<string>>;
  /** rule or machine → names its guards and effects read */
  reads: Map<string, Set<string>>;
  /** rule or machine → inputs its effects set */
  sets: Map<string, Set<string>>;
  /** rule or machine → app functions it calls */
  calls: Map<string, Set<string>>;
  /** rule → decisions whose change triggers it (on: "changed.x") */
  watches: Map<string, Set<string>>;
  /** decisions in dependency order (requirements first) */
  order: string[];
}

export function analyse(m: Merged, problems: Problem[] = []): Structure {
  const s: Structure = { requires: new Map(), reads: new Map(), sets: new Map(), calls: new Map(), watches: new Map(), order: [] };
  const known = new Set([...Object.keys(m.inputs), ...Object.keys(m.decisions), ...Object.keys(m.machines)]);
  const where = (name: string) => `${m.owner.get(name)?.module ?? "main"}.`;
  const unknown = (names: Iterable<string>, path: string, bound: ReadonlySet<string> = new Set()) => {
    for (const n of names) if (!known.has(n) && !bound.has(n)) problems.push({ path, message: `Unknown name "${n}". Known: ${[...known].join(", ") || "none"}.` });
  };

  for (const [name, def] of Object.entries(m.inputs)) {
    const path = `${where(name)}inputs.${name}`;
    checkName(name, path, problems);
    if (def.type && !TYPES.includes(def.type)) problems.push({ path: `${path}.type`, message: `Type must be one of ${TYPES.join(", ")}.` });
    if (def.allowed !== undefined) {
      try {
        const names = unaryTestNames(parseUnaryTests(def.allowed));
        unknown(names, `${path}.allowed`);
      } catch (e) {
        problems.push({ path: `${path}.allowed`, message: `FEEL: ${(e as Error).message}` });
      }
    }
    if (def.source !== undefined && typeof def.source !== "string") problems.push({ path: `${path}.source`, message: "source is a string (A2UI: a JSON Pointer)." });
  }

  for (const [name, def] of Object.entries(m.decisions)) {
    const path = `${where(name)}decisions.${name}`;
    checkName(name, path, problems);
    if (def.type && !TYPES.includes(def.type)) problems.push({ path: `${path}.type`, message: `Type must be one of ${TYPES.join(", ")}.` });
    const reads = new Set<string>();
    const forms = [def.expression !== undefined, def.table !== undefined, def.context !== undefined].filter(Boolean).length;
    if (forms !== 1) problems.push({ path, message: "A decision has exactly one of expression, table or context." });
    if (def.expression !== undefined) {
      const n = parse(def.expression, `${path}.expression`, problems);
      if (n) freeNames(n, new Set(), reads);
    }
    if (def.context !== undefined) {
      const bound = new Set<string>();
      if (!Array.isArray(def.context)) problems.push({ path: `${path}.context`, message: "context is a list of {name, expression}." });
      else
        def.context.forEach((e, i) => {
          if (!e || typeof e.name !== "string" || !NAME.test(e.name)) problems.push({ path: `${path}.context[${i}].name`, message: "Entry names are FEEL names without spaces." });
          else if (bound.has(e.name)) problems.push({ path: `${path}.context[${i}].name`, message: `Entry "${e.name}" twice.` });
          const n = parse(e?.expression, `${path}.context[${i}].expression`, problems);
          if (n) for (const x of freeNames(n, bound)) reads.add(x);
          if (e?.name) bound.add(e.name);
        });
      if (def.result !== undefined) {
        const n = parse(def.result, `${path}.result`, problems);
        if (n) for (const x of freeNames(n, bound)) reads.add(x);
      }
    }
    if (def.table !== undefined) checkTable(def, path, problems, reads);
    unknown(reads, path);
    s.requires.set(name, new Set([...reads].filter((r) => known.has(r))));
  }

  // Decisions may not depend on themselves through others (DMN requirement graphs are acyclic).
  const state = new Map<string, 1 | 2>();
  const visit = (n: string, stack: string[]) => {
    if (state.get(n) === 2) return;
    if (state.get(n) === 1) {
      const cycle = [...stack.slice(stack.indexOf(n)), n];
      problems.push({ path: `${where(n)}decisions.${n}`, message: `Decisions depend on each other in a circle: ${cycle.join(" → ")}.` });
      return;
    }
    state.set(n, 1);
    for (const d of s.requires.get(n) ?? []) if (m.decisions[d]) visit(d, [...stack, n]);
    state.set(n, 2);
    s.order.push(n);
  };
  for (const n of Object.keys(m.decisions)) visit(n, []);

  const effectsOf = (owner: string, effects: unknown, path: string, extra: ReadonlySet<string>) => checkEffects(owner, effects, path, problems, m, s, extra, unknown);
  const eventBound = new Set(["event"]);
  for (const [name, rule] of Object.entries(m.rules)) {
    const path = `${where(name)}rules.${name}`;
    checkName(name, path, problems);
    s.reads.set(name, new Set());
    s.sets.set(name, new Set());
    s.calls.set(name, new Set());
    s.watches.set(name, new Set());
    const on = Array.isArray(rule.on) ? rule.on : [rule.on];
    if (!on.length || on.some((e) => typeof e !== "string" || !EVENT.test(e))) problems.push({ path: `${path}.on`, message: 'on is an event name or list of names ("applyCoupon", "changed.discount", "error", "*").' });
    for (const e of on) if (typeof e === "string" && e.startsWith("changed.")) {
      const target = e.slice(8);
      if (!m.decisions[target] && !m.inputs[target] && !m.machines[target]) problems.push({ path: `${path}.on`, message: `"${e}" watches "${target}", which is not a decision, input or machine.` });
      else s.watches.get(name)!.add(target);
    }
    if (rule.when !== undefined) {
      const n = parse(rule.when, `${path}.when`, problems);
      if (n) for (const x of freeNames(n, eventBound)) {
        s.reads.get(name)!.add(x);
        if (!known.has(x)) unknown([x], `${path}.when`);
      }
    }
    if (!Array.isArray(rule.do)) problems.push({ path: `${path}.do`, message: "do is a list of effects." });
    else effectsOf(name, rule.do, `${path}.do`, eventBound);
  }

  for (const [name, machine] of Object.entries(m.machines)) {
    const path = `${where(name)}machines.${name}`;
    checkName(name, path, problems);
    s.reads.set(name, new Set());
    s.sets.set(name, new Set());
    s.calls.set(name, new Set());
    const states = machine.states ?? {};
    if (!states[machine.initial]) problems.push({ path: `${path}.initial`, message: `initial "${machine.initial}" is not one of the states: ${Object.keys(states).join(", ")}.` });
    for (const [st, def] of Object.entries(states)) {
      const sp = `${path}.states.${st}`;
      const transitions: [Transition, string][] = [];
      for (const [ev, t] of Object.entries(def.on ?? {})) {
        if (!EVENT.test(ev)) problems.push({ path: `${sp}.on.${ev}`, message: "Not an event name." });
        (Array.isArray(t) ? t : [t]).forEach((x, i) => transitions.push([x, `${sp}.on.${ev}[${i}]`]));
      }
      (def.always ?? []).forEach((x, i) => transitions.push([x, `${sp}.always[${i}]`]));
      for (const [t, tp] of transitions) {
        if (t.target !== undefined && !states[t.target]) problems.push({ path: `${tp}.target`, message: `target "${t.target}" is not a state of ${name}.` });
        if (t.when !== undefined) {
          const n = parse(t.when, `${tp}.when`, problems);
          if (n) for (const x of freeNames(n, eventBound)) {
            s.reads.get(name)!.add(x);
            if (!known.has(x)) unknown([x], `${tp}.when`);
          }
        }
        if (t.do) effectsOf(name, t.do, `${tp}.do`, eventBound);
      }
      if (def.entry) effectsOf(name, def.entry, `${sp}.entry`, eventBound);
      if (def.exit) effectsOf(name, def.exit, `${sp}.exit`, eventBound);
    }
  }

  m.tests.forEach(({ module, test }, i) => {
    const path = `${module}.tests[${i}]`;
    for (const k of Object.keys(test.inputs ?? {})) if (!m.inputs[k]) problems.push({ path: `${path}.inputs.${k}`, message: `"${k}" is not an input.` });
    for (const k of Object.keys(test.expect ?? {})) if (!m.decisions[k] && !m.inputs[k]) problems.push({ path: `${path}.expect.${k}`, message: `"${k}" is not a decision.` });
  });
  return s;
}

function checkName(name: string, path: string, problems: Problem[]) {
  if (!NAME.test(name)) problems.push({ path, message: `"${name}" is not a FEEL name: letters, digits and _, no spaces, not starting with a digit.` });
  else if (RESERVED.has(name)) problems.push({ path, message: `"${name}" is reserved in FEEL.` });
}

function checkTable(def: DecisionDef, path: string, problems: Problem[], reads: Set<string>) {
  const t = def.table!;
  const tp = `${path}.table`;
  if (!t || !Array.isArray(t.inputs) || !Array.isArray(t.outputs) || !Array.isArray(t.rules)) {
    problems.push({ path: tp, message: "A table has inputs, outputs and rules (lists)." });
    return;
  }
  const policy = t.hitPolicy ?? "UNIQUE";
  if (!POLICIES.includes(policy)) problems.push({ path: `${tp}.hitPolicy`, message: `hitPolicy is one of ${POLICIES.join(", ")}.` });
  if (t.aggregation !== undefined) {
    if (!AGGREGATIONS.includes(t.aggregation)) problems.push({ path: `${tp}.aggregation`, message: `aggregation is one of ${AGGREGATIONS.join(", ")}.` });
    if (policy !== "COLLECT") problems.push({ path: `${tp}.aggregation`, message: "An aggregation needs hitPolicy COLLECT." });
    if (t.outputs.length !== 1) problems.push({ path: `${tp}.aggregation`, message: "An aggregation needs exactly one output." });
  }
  if (!t.outputs.length) problems.push({ path: `${tp}.outputs`, message: "A table has at least one output." });
  const outNames = new Set<string>();
  t.outputs.forEach((o, i) => {
    if (t.outputs.length > 1 && (!o?.name || !NAME.test(o.name))) problems.push({ path: `${tp}.outputs[${i}].name`, message: "Each output of a multi-output table has a FEEL name." });
    if (o?.name && outNames.has(o.name)) problems.push({ path: `${tp}.outputs[${i}].name`, message: `Output "${o.name}" twice.` });
    outNames.add(o?.name);
    if (o?.default !== undefined) {
      const n = parse(o.default, `${tp}.outputs[${i}].default`, problems);
      if (n) freeNames(n, new Set(), reads);
    }
    if ((policy === "PRIORITY" || policy === "OUTPUT ORDER") && !o?.values?.length) problems.push({ path: `${tp}.outputs[${i}].values`, message: `${policy} ranks by the output's values list; give it.` });
  });
  t.inputs.forEach((inp, i) => {
    const n = parse(inp?.expression, `${tp}.inputs[${i}].expression`, problems);
    if (n) freeNames(n, new Set(), reads);
  });
  t.rules.forEach((r, ri) => {
    const rp = `${tp}.rules[${ri}]`;
    if (!Array.isArray(r?.when) || r.when.length !== t.inputs.length) problems.push({ path: `${rp}.when`, message: `when has one unary test per input (${t.inputs.length}); "-" matches anything.` });
    if (!Array.isArray(r?.then) || r.then.length !== t.outputs.length) problems.push({ path: `${rp}.then`, message: `then has one expression per output (${t.outputs.length}).` });
    (r?.when ?? []).forEach((w, wi) => {
      if (typeof w !== "string") return problems.push({ path: `${rp}.when[${wi}]`, message: "A unary test is a string." });
      try {
        for (const x of unaryTestNames(parseUnaryTests(w))) reads.add(x);
      } catch (e) {
        problems.push({ path: `${rp}.when[${wi}]`, message: `FEEL: ${(e as Error).message}` });
      }
    });
    (r?.then ?? []).forEach((e, ei) => {
      const n = parse(e, `${rp}.then[${ei}]`, problems);
      if (n) freeNames(n, new Set(), reads);
    });
  });
}

function checkEffects(
  owner: string,
  effects: unknown,
  path: string,
  problems: Problem[],
  m: Merged,
  s: Structure,
  bound: ReadonlySet<string>,
  unknown: (names: Iterable<string>, path: string, bound?: ReadonlySet<string>) => void,
) {
  if (!Array.isArray(effects)) {
    problems.push({ path, message: "Effects are a list." });
    return;
  }
  const read = (src: unknown, p: string) => {
    const n = parse(src, p, problems);
    if (!n) return;
    for (const x of freeNames(n, bound)) {
      s.reads.get(owner)!.add(x);
      unknown([x], p);
    }
  };
  const args = (a: unknown, p: string) => {
    if (a === undefined) return;
    if (!a || typeof a !== "object" || Array.isArray(a)) return problems.push({ path: p, message: "data / args map names to FEEL expressions." });
    for (const [k, v] of Object.entries(a)) read(v, `${p}.${k}`);
  };
  const settable = (name: unknown, p: string) => {
    if (typeof name !== "string" || !m.inputs[name]) problems.push({ path: p, message: `Only inputs can be set; "${String(name)}" is not one${m.decisions[String(name)] ? " (it is a decision: change its definition instead)" : ""}.` });
    else s.sets.get(owner)!.add(name);
  };
  (effects as Effect[]).forEach((e, i) => {
    const p = `${path}[${i}]`;
    if (!e || typeof e !== "object") return problems.push({ path: p, message: "An effect is an object." });
    const keys = ["set", "raise", "send", "cancel", "call", "if", "log"].filter((k) => k in e);
    if (keys.length !== 1) return problems.push({ path: p, message: "An effect is exactly one of set, raise, send, cancel, call, if, log." });
    if ("set" in e) {
      settable(e.set, `${p}.set`);
      read(e.to, `${p}.to`);
    } else if ("raise" in e) {
      if (typeof e.raise !== "string" || !EVENT.test(e.raise) || e.raise.includes("*")) problems.push({ path: `${p}.raise`, message: "Not an event name." });
      args(e.data, `${p}.data`);
    } else if ("send" in e) {
      if (typeof e.send !== "string" || !EVENT.test(e.send) || e.send.includes("*")) problems.push({ path: `${p}.send`, message: "Not an event name." });
      if (e.delayMs !== undefined && !(typeof e.delayMs === "number" && e.delayMs >= 0 && e.delayMs <= 86_400_000)) problems.push({ path: `${p}.delayMs`, message: "delayMs is 0 to 86400000." });
      args(e.data, `${p}.data`);
    } else if ("cancel" in e) {
      if (typeof e.cancel !== "string" || !e.cancel) problems.push({ path: `${p}.cancel`, message: "cancel names a send id." });
    } else if ("call" in e) {
      if (typeof e.call !== "string" || !e.call) problems.push({ path: `${p}.call`, message: "call names an app function." });
      else s.calls.get(owner)!.add(e.call);
      args(e.args, `${p}.args`);
      if (e.result !== undefined) settable(e.result, `${p}.result`);
      if (e.concurrency !== undefined && !CONCURRENCY.includes(e.concurrency)) problems.push({ path: `${p}.concurrency`, message: `concurrency is one of ${CONCURRENCY.join(", ")}.` });
      if (e.timeoutMs !== undefined && !(typeof e.timeoutMs === "number" && e.timeoutMs > 0)) problems.push({ path: `${p}.timeoutMs`, message: "timeoutMs is a positive number." });
      for (const k of ["done", "error"] as const) if (e[k] !== undefined && (typeof e[k] !== "string" || !EVENT.test(e[k]!))) problems.push({ path: `${p}.${k}`, message: "Not an event name." });
    } else if ("if" in e) {
      read(e.if, `${p}.if`);
      checkEffects(owner, e.then, `${p}.then`, problems, m, s, bound, unknown);
      if (e.else !== undefined) checkEffects(owner, e.else, `${p}.else`, problems, m, s, bound, unknown);
    } else if ("log" in e) read(e.log, `${p}.log`);
  });
}

/* ── The graph as a drawing: nodes in layers, edges between them ── */

export interface ViewNode {
  id: string;
  kind: Kind | "function";
  module: string;
  label: string;
  description?: string;
  /** Column: inputs 0, each decision one right of what it needs, rules and machines right of what they read. */
  layer: number;
  /** Detail for the drawing: a table's hit policy and rule count, an expression, a machine's states. */
  detail?: string;
}
export interface ViewEdge {
  from: string;
  to: string;
  /** requires: a decision needs it; reads: a guard or effect reads it; sets: an effect writes the input; triggers: changed.x starts the rule; calls: an app function. */
  kind: "requires" | "reads" | "sets" | "triggers" | "calls";
  /** Points back to an earlier layer (a rule setting an input): drawn as a loop. */
  back?: boolean;
}
export interface GraphView {
  nodes: ViewNode[];
  edges: ViewEdge[];
  layers: number;
}

export function graphView(m: Merged, s: Structure): GraphView {
  const nodes = new Map<string, ViewNode>();
  const edges: ViewEdge[] = [];
  const layer = new Map<string, number>();
  for (const n of Object.keys(m.inputs)) layer.set(n, 0);
  for (const n of Object.keys(m.machines)) layer.set(n, 0);
  for (const n of s.order) layer.set(n, 1 + Math.max(0, ...[...(s.requires.get(n) ?? [])].map((d) => layer.get(d) ?? 0)));
  const after = (names: Iterable<string>) => 1 + Math.max(0, ...[...names].map((d) => layer.get(d) ?? 0));
  for (const n of Object.keys(m.rules)) layer.set(n, after([...(s.reads.get(n) ?? []), ...(s.watches.get(n) ?? [])]));
  // A machine reads names too; keep it right of them so its guard edges run forward.
  for (const n of Object.keys(m.machines)) layer.set(n, after(s.reads.get(n) ?? []));

  const add = (id: string, kind: ViewNode["kind"], def: { description?: string } | undefined, detail?: string) =>
    nodes.set(id, { id, kind, module: m.owner.get(id)?.module ?? "", label: id, layer: layer.get(id) ?? 0, ...(def?.description ? { description: def.description } : {}), ...(detail ? { detail } : {}) });
  for (const [n, d] of Object.entries(m.inputs)) add(n, "input", d, [d.type, d.source && `← ${d.source}`].filter(Boolean).join(" "));
  for (const [n, d] of Object.entries(m.decisions))
    add(n, "decision", d, d.table ? `${d.table.hitPolicy ?? "UNIQUE"}${d.table.aggregation ? ` ${d.table.aggregation}` : ""} · ${d.table.rules?.length ?? 0} rules` : d.context ? `context · ${d.context.length} entries` : d.expression);
  for (const [n, d] of Object.entries(m.rules)) add(n, "rule", d, `on ${(Array.isArray(d.on) ? d.on : [d.on]).join(", ")}${d.when ? ` when ${d.when}` : ""}`);
  for (const [n, d] of Object.entries(m.machines)) add(n, "machine", d, Object.keys(d.states ?? {}).join(" → "));

  for (const [n, deps] of s.requires) for (const d of deps) edges.push({ from: d, to: n, kind: "requires" });
  for (const [n, reads] of s.reads) for (const d of reads) if (nodes.has(d)) edges.push({ from: d, to: n, kind: "reads" });
  for (const [n, w] of s.watches) for (const d of w) edges.push({ from: d, to: n, kind: "triggers" });
  for (const [n, sets] of s.sets) for (const d of sets) edges.push({ from: n, to: d, kind: "sets", back: (layer.get(d) ?? 0) <= (layer.get(n) ?? 0) });
  for (const [n, fns] of s.calls)
    for (const f of fns) {
      const id = `fn:${f}`;
      if (!nodes.has(id)) nodes.set(id, { id, kind: "function", module: "", label: `${f}()`, layer: (layer.get(n) ?? 0) + 1 });
      else nodes.get(id)!.layer = Math.max(nodes.get(id)!.layer, (layer.get(n) ?? 0) + 1);
      edges.push({ from: n, to: id, kind: "calls" });
    }
  const list = [...nodes.values()];
  return { nodes: list, edges, layers: 1 + Math.max(0, ...list.map((n) => n.layer)) };
}

export const FEEL_BUILTINS = BUILTIN_NAMES;
