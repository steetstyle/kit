// Text and JSON Schema an agent reads before it writes or patches a decision graph.
import { BUILTIN_NAMES } from "./feel.ts";

/** The decision language for an agent's prompt: the graph format, FEEL, events, operations and the rules of the engine. */
export function describeDecisionLanguage(): string {
  return `# Decision graphs

A decision graph is JSON with five optional parts. Names are unique across the whole graph and are FEEL names
(letters, digits, _; no spaces).

- inputs: { name: { type?, default?, source?, allowed?, description? } } — variables the app, the user or you set.
  type is string | number | boolean | date | list | context | any. source is where the app keeps the value
  (in A2UI a data model path like "/cart/total"): reads and writes go there. allowed is FEEL unary tests a value must pass.
- decisions: { name: { expression } | { table } | { context, result? } } — values computed from inputs and other
  decisions. Which names a decision reads is found from its FEEL; you never list dependencies. No cycles.
  - expression: one FEEL expression.
  - table: { hitPolicy?, aggregation?, inputs: [{ expression }], outputs: [{ name, values?, default? }],
    rules: [{ when: [unary test per input], then: [expression per output], annotation? }] }.
    hitPolicy (DMN): UNIQUE (default; two matches is an error), ANY (matches must agree), FIRST (first match in
    rule order), PRIORITY (match whose output comes first in the output's values), RULE ORDER (list of all
    matches), OUTPUT ORDER (list, by values), COLLECT (list; with aggregation SUM | MIN | MAX | COUNT and one output).
    No match: the outputs' default expressions, else null (single hit) or [] (list).
    Several outputs make each result a context { output: value }.
  - context: [{ name, expression }] — entries see earlier entries; result (an expression over them) is the value,
    else the whole context.
- rules: { name: { on, when?, do: [effects] } } — on an event, when the guard holds, run effects.
- machines: { name: { initial, states: { state: { on?: { event: transition | [transition] }, always?: [transition],
  entry?: [effects], exit?: [effects], final? } } } } — transition is { target?, when?, do? }. The machine's name reads
  as its current state in FEEL (checkout = "payment").
- tests: [{ name?, inputs: {...}, expect: { decision: value } }] — checked before every change is accepted.

## FEEL (DMN 1.5)

Literals: 12, 1.5, "text", true, false, null, [1, 2], { a: 1 }, date("2026-12-15"), duration("P3D").
Operators: + - * / ** ; = != < <= > >= ; and, or (three-valued: null is unknown) ; x between a and b ;
x in [1..5] / (1..5] / ]1..5[ ; x in ("a", "b") ; if c then a else b ; for x in list return e ;
some x in list satisfies c ; every x in list satisfies c ; list[condition] ; list[1] (1-based; -1 is last) ;
context.key ; list.key (the key of every item).
Errors and type mismatches give null, never an exception. "x = null" tests for null.
Built-in functions: ${BUILTIN_NAMES.join(", ")}.

Unary tests (table rule cells, allowed): "-" (anything), "< 10", ">= limit", "[1..5]", "\\"gold\\", \\"silver\\"",
"not(\\"blocked\\")", "date(\\"2026-01-01\\")", or a condition on ? ("? > 3 and ? < 9"). Commas mean "or".

## Events and effects (W3C SCXML)

Events have a name with dot-separated parts. A descriptor matches the event or any event below it: "error" matches
"error.execution"; "*" matches everything. In guards and effects, event is { name, data, actor }.

Engine events: changed.<name> when a decision, input or machine that a rule watches changes (data: from, to);
done.call.<key> / error.call.<key> when a call ends (data: result | message); done.state.<machine> on a final state;
error.execution when a guard or effect fails (data: message, path).

Effects run in order; a failing effect stops the rest of its list and raises error.execution.
- { "set": input, "to": FEEL }
- { "raise": event, "data"?: { key: FEEL } } — runs within this step, before any outside event
- { "send": event, "data"?, "delayMs"?, "id"? } — later; same id replaces the pending one
- { "cancel": id }
- { "call": function, "args"?: { key: FEEL }, "result"?: input, "concurrency"?: "switch" | "queue" | "drop" | "parallel",
  "key"?, "timeoutMs"?, "done"?: event, "error"?: event } — an app function. switch (default) cancels the running call
  with the same key and drops its late result; queue runs one after another; drop ignores new calls while one runs.
- { "if": FEEL, "then": [effects], "else"?: [effects] }
- { "log": FEEL }

One event runs to completion: guards are checked first, then effects run; then internal events (raise, changed.*)
and eventless transitions, until nothing is left. Only then is the next outside event taken, so a result never
lands in the middle of another step.

## Changing the graph

Send operations with the revision you read (baseRevision). If someone changed the graph since, you get a conflict
with the current revision: read again and retry. All operations of one change apply together or not at all; the
result must have no problems and every test must pass.
Operations: define { module?, graph } ; removeModule { module } ; setInput | setDecision | setRule | setMachine
{ name, value, module? } ; remove { name } ; setTableRule { decision, index, rule } ; insertTableRule { decision,
index?, rule } ; removeTableRule { decision, index } ; setTests { tests, module? }.

Read with inspect (everything and current values), explain (why a value is what it is: the decision tree with the
table rules that matched) and evaluate (values with some inputs replaced, nothing changes). Every change, event,
rule, call and value change is kept in a journal with who did it.`;
}

const feel = { type: "string", description: "FEEL expression" };
const effects = { type: "array", items: { $ref: "#/$defs/effect" } };
const transition = {
  type: "object",
  additionalProperties: false,
  properties: { target: { type: "string" }, when: feel, do: effects },
};

/** JSON Schema (2020-12) of a decision graph module. */
export const decisionGraphSchema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "Decision graph",
  type: "object",
  additionalProperties: false,
  properties: {
    inputs: {
      type: "object",
      additionalProperties: {
        type: "object",
        additionalProperties: false,
        properties: {
          type: { enum: ["string", "number", "boolean", "date", "list", "context", "any"] },
          default: {},
          source: { type: "string" },
          allowed: { type: "string", description: "FEEL unary tests" },
          description: { type: "string" },
        },
      },
    },
    decisions: {
      type: "object",
      additionalProperties: {
        type: "object",
        additionalProperties: false,
        properties: {
          description: { type: "string" },
          type: { enum: ["string", "number", "boolean", "date", "list", "context", "any"] },
          expression: feel,
          table: { $ref: "#/$defs/table" },
          context: { type: "array", items: { type: "object", required: ["name", "expression"], properties: { name: { type: "string" }, expression: feel } } },
          result: feel,
        },
        oneOf: [{ required: ["expression"] }, { required: ["table"] }, { required: ["context"] }],
      },
    },
    rules: {
      type: "object",
      additionalProperties: {
        type: "object",
        additionalProperties: false,
        required: ["on", "do"],
        properties: {
          on: { oneOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
          when: feel,
          do: effects,
          description: { type: "string" },
        },
      },
    },
    machines: {
      type: "object",
      additionalProperties: {
        type: "object",
        required: ["initial", "states"],
        properties: {
          initial: { type: "string" },
          description: { type: "string" },
          states: {
            type: "object",
            additionalProperties: {
              type: "object",
              additionalProperties: false,
              properties: {
                on: { type: "object", additionalProperties: { oneOf: [transition, { type: "array", items: transition }] } },
                always: { type: "array", items: transition },
                entry: effects,
                exit: effects,
                final: { type: "boolean" },
              },
            },
          },
        },
      },
    },
    tests: {
      type: "array",
      items: { type: "object", required: ["inputs", "expect"], properties: { name: { type: "string" }, inputs: { type: "object" }, expect: { type: "object" } } },
    },
  },
  $defs: {
    table: {
      type: "object",
      required: ["inputs", "outputs", "rules"],
      properties: {
        hitPolicy: { enum: ["UNIQUE", "ANY", "PRIORITY", "FIRST", "RULE ORDER", "OUTPUT ORDER", "COLLECT"] },
        aggregation: { enum: ["SUM", "MIN", "MAX", "COUNT"] },
        inputs: { type: "array", items: { type: "object", required: ["expression"], properties: { expression: feel, label: { type: "string" } } } },
        outputs: {
          type: "array",
          minItems: 1,
          items: { type: "object", properties: { name: { type: "string" }, values: { type: "array" }, default: feel } },
        },
        rules: {
          type: "array",
          items: {
            type: "object",
            required: ["when", "then"],
            properties: { when: { type: "array", items: { type: "string" } }, then: { type: "array", items: feel }, annotation: { type: "string" } },
          },
        },
      },
    },
    effect: {
      type: "object",
      oneOf: [
        { required: ["set", "to"], properties: { set: { type: "string" }, to: feel } },
        { required: ["raise"], properties: { raise: { type: "string" }, data: { type: "object", additionalProperties: feel } } },
        { required: ["send"], properties: { send: { type: "string" }, data: { type: "object", additionalProperties: feel }, delayMs: { type: "number", minimum: 0 }, id: { type: "string" } } },
        { required: ["cancel"], properties: { cancel: { type: "string" } } },
        {
          required: ["call"],
          properties: {
            call: { type: "string" },
            args: { type: "object", additionalProperties: feel },
            result: { type: "string" },
            concurrency: { enum: ["switch", "queue", "drop", "parallel"] },
            key: { type: "string" },
            timeoutMs: { type: "number", exclusiveMinimum: 0 },
            done: { type: "string" },
            error: { type: "string" },
          },
        },
        { required: ["if", "then"], properties: { if: feel, then: effects, else: effects } },
        { required: ["log"], properties: { log: feel } },
      ],
    },
  },
} as const;
