// The decision graph as JSON: what an agent writes, patches and reads back. Plain data, so it travels in A2UI
// messages, is stored and diffed, and can be checked before it runs.
//
// The model follows OMG DMN 1.5 for decisions (input data, decisions with literal expressions, boxed contexts and
// decision tables, information requirements found from the expressions) and W3C SCXML for behaviour (events,
// event-condition-action rules, state machines, run-to-completion, invoke-style async calls). Expressions are FEEL.

/** Value types an input or decision may declare; checked on writes and in explain(). */
export type ValueType = "string" | "number" | "boolean" | "date" | "list" | "context" | "any";

/** Input data (DMN): a variable the app, the user or the agent sets. */
export interface InputDef {
  type?: ValueType;
  /** JSON value used until something sets it. */
  default?: unknown;
  /** Where the host keeps it (A2UI: a JSON Pointer into the surface data model, "/form/total"). Reads and writes go there. */
  source?: string;
  /** FEEL unary tests the value must pass ("[0..100]", "\"bireysel\", \"kurumsal\""); a failing write is refused. */
  allowed?: string;
  description?: string;
}

export type HitPolicy = "UNIQUE" | "ANY" | "PRIORITY" | "FIRST" | "RULE ORDER" | "OUTPUT ORDER" | "COLLECT";
export type Aggregation = "SUM" | "MIN" | "MAX" | "COUNT";

export interface TableInput {
  /** FEEL expression whose value the rules test ("order.total", "membership"). */
  expression: string;
  label?: string;
}
export interface TableOutput {
  name: string;
  /** Allowed values in priority order (DMN output values); PRIORITY and OUTPUT ORDER rank by this list. */
  values?: (string | number | boolean)[];
  /** FEEL expression used when no rule matches (DMN default output entry). */
  default?: string;
}
export interface TableRule {
  /** One FEEL unary test per input: "-", "< 100", "[1..5]", "\"gold\", \"silver\"", "not(0)". */
  when: string[];
  /** One FEEL expression per output. */
  then: string[];
  /** Why the rule exists (DMN annotation); shown in explain(). */
  annotation?: string;
}
export interface DecisionTable {
  /** Default UNIQUE, as in DMN. */
  hitPolicy?: HitPolicy;
  /** Only with COLLECT and a single output. */
  aggregation?: Aggregation;
  inputs: TableInput[];
  outputs: TableOutput[];
  rules: TableRule[];
}
export interface ContextEntry {
  name: string;
  expression: string;
}

/** A decision (DMN). Exactly one of expression, table or context. Its requirements are the names its FEEL reads. */
export interface DecisionDef {
  description?: string;
  type?: ValueType;
  /** Literal expression. */
  expression?: string;
  table?: DecisionTable;
  /** Boxed context: entries see the ones before them; `result` (an expression over them) is the value, else the whole context. */
  context?: ContextEntry[];
  result?: string;
}

/** What an effect writes values with: FEEL expressions, evaluated when the effect runs (with `event` in scope). */
export type FeelArgs = Record<string, string>;

export type Concurrency = "switch" | "queue" | "drop" | "parallel";

/** Executable content (SCXML §4), run in order; an error stops the rest of its block and raises error.execution. */
export type Effect =
  | { set: string; to: string }
  | { raise: string; data?: FeelArgs }
  | { send: string; data?: FeelArgs; delayMs?: number; id?: string }
  | { cancel: string }
  | {
      call: string;
      args?: FeelArgs;
      /** Input that receives the result. */
      result?: string;
      /** What a new call does while one with the same key runs: switch (cancel the old one; default), queue, drop, parallel. */
      concurrency?: Concurrency;
      key?: string;
      timeoutMs?: number;
      /** Events raised when it ends; default done.call.<key> / error.call.<key>. */
      done?: string;
      error?: string;
    }
  | { if: string; then: Effect[]; else?: Effect[] }
  | { log: string };

/** Event-condition-action rule: on a matching event, when the guard holds, run the effects. All matching rules run, in order. */
export interface RuleDef {
  /** SCXML event descriptors: "applyCoupon", "error" (matches error.execution), "changed.discount", "*". */
  on: string | string[];
  /** FEEL guard with `event` ({name, data, actor}) in scope; null or an error counts as false (SCXML §5.9). */
  when?: string;
  do: Effect[];
  description?: string;
}

export interface Transition {
  target?: string;
  when?: string;
  do?: Effect[];
}
export interface StateDef {
  /** Event descriptor → transitions; the first whose guard holds is taken (document order). */
  on?: Record<string, Transition | Transition[]>;
  /** Eventless transitions, checked after every step until none is enabled (SCXML). */
  always?: Transition[];
  entry?: Effect[];
  exit?: Effect[];
  final?: boolean;
}
/** A flat SCXML-style machine. Its name reads as the current state in FEEL (`checkout = "payment"`). */
export interface MachineDef {
  initial: string;
  states: Record<string, StateDef>;
  description?: string;
}

/** A check the graph must pass before a change is accepted: given inputs, decisions have these values. */
export interface TestCase {
  name?: string;
  inputs: Record<string, unknown>;
  expect: Record<string, unknown>;
}

/** One module of the graph. A surface may hold several (one per A2UI Decisions component); names are unique across them. */
export interface DecisionGraph {
  inputs?: Record<string, InputDef>;
  decisions?: Record<string, DecisionDef>;
  rules?: Record<string, RuleDef>;
  machines?: Record<string, MachineDef>;
  tests?: TestCase[];
}

export type Kind = "input" | "decision" | "rule" | "machine";

/** An agent's (or app's) change, applied atomically with others: all pass the checks and tests, or none is applied. */
export type Operation =
  | { op: "define"; module?: string; graph: DecisionGraph }
  | { op: "removeModule"; module: string }
  | { op: "setInput"; name: string; value: InputDef; module?: string }
  | { op: "setDecision"; name: string; value: DecisionDef; module?: string }
  | { op: "setRule"; name: string; value: RuleDef; module?: string }
  | { op: "setMachine"; name: string; value: MachineDef; module?: string }
  | { op: "remove"; name: string }
  | { op: "setTableRule"; decision: string; index: number; rule: TableRule }
  | { op: "insertTableRule"; decision: string; index?: number; rule: TableRule }
  | { op: "removeTableRule"; decision: string; index: number }
  | { op: "setTests"; tests: TestCase[]; module?: string };

/** Who did something; the journal records it with every entry. */
export type Actor = "agent" | "user" | "app" | "engine";

export interface Problem {
  /** Where, as a dotted path into the graph ("decisions.discount.table.rules[2].when[0]"). */
  path: string;
  message: string;
}
