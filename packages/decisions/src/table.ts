// DMN decision tables (OMG DMN 1.5 §8): input entries are FEEL unary tests, output entries FEEL expressions, and the
// hit policy says what the table returns when several rules match.
//
// Choices where the standard leaves room (also in docs/decisions.md):
// - UNIQUE with two matches and ANY with differing outputs are errors: the result is null and the trace says why.
// - No match: the outputs' `default` expressions if given, else null for single-hit policies and [] for multi-hit ones.
// - COLLECT with an aggregation and no match: COUNT gives 0, SUM / MIN / MAX give null.
// - An input entry that evaluates to null (unknown) does not match.
import { equal, evaluateNode, kindOf, parseExpression, parseUnaryTests, testInput, type FeelEnv, type FeelValue } from "./feel.ts";
import type { DecisionTable } from "./types.ts";

export interface RuleTrace {
  index: number;
  /** Per input: true, false or null (unknown). */
  entries: (boolean | null)[];
  matched: boolean;
  annotation?: string;
  output?: FeelValue;
}
export interface TableTrace {
  hitPolicy: string;
  inputs: { expression: string; value: FeelValue }[];
  rules: RuleTrace[];
  /** Indexes of the rules whose output made the result. */
  hits: number[];
  usedDefault: boolean;
  error?: string;
}

const single = (t: DecisionTable) => t.outputs.length === 1;

function ruleOutput(t: DecisionTable, outputs: FeelValue[]): FeelValue {
  if (single(t)) return outputs[0];
  return Object.fromEntries(t.outputs.map((o, i) => [o.name, outputs[i]]));
}

/** Rank of a rule's outputs in the outputs' `values` lists (lower ranks first), for PRIORITY and OUTPUT ORDER. */
function rank(t: DecisionTable, outputs: FeelValue[]): number[] {
  return t.outputs.map((o, i) => {
    const r = o.values?.findIndex((v) => equal(v, outputs[i]) === true) ?? -1;
    return r < 0 ? Number.MAX_SAFE_INTEGER : r;
  });
}
const byRank = (a: number[], b: number[]) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
};

export function evaluateTable(t: DecisionTable, env: FeelEnv): { value: FeelValue; trace: TableTrace } {
  const policy = t.hitPolicy ?? "UNIQUE";
  const inputs = t.inputs.map((i) => ({ expression: i.expression, value: evaluateNode(parseExpression(i.expression), env) }));
  const rules: RuleTrace[] = [];
  const matched: { index: number; outputs: FeelValue[] }[] = [];
  t.rules.forEach((rule, index) => {
    const entries: (boolean | null)[] = [];
    let ok = true;
    for (let i = 0; i < t.inputs.length; i++) {
      // Short-circuit like a person reading the table, but record the rest as not evaluated (null).
      if (!ok) {
        entries.push(null);
        continue;
      }
      const r = testInput(parseUnaryTests(rule.when[i] ?? "-"), inputs[i].value, env);
      entries.push(r === null ? null : r === true);
      if (r !== true) ok = false;
    }
    const trace: RuleTrace = { index, entries, matched: ok, ...(rule.annotation ? { annotation: rule.annotation } : {}) };
    if (ok) {
      const outputs = t.outputs.map((_, i) => evaluateNode(parseExpression(rule.then[i] ?? "null"), env));
      trace.output = ruleOutput(t, outputs);
      matched.push({ index, outputs });
    }
    rules.push(trace);
  });

  const trace: TableTrace = { hitPolicy: policy + (t.aggregation ? ` ${t.aggregation}` : ""), inputs, rules, hits: [], usedDefault: false };
  const multi = policy === "RULE ORDER" || policy === "OUTPUT ORDER" || policy === "COLLECT";

  if (!matched.length) {
    if (t.outputs.some((o) => o.default)) {
      trace.usedDefault = true;
      const outputs = t.outputs.map((o) => (o.default ? evaluateNode(parseExpression(o.default), env) : null));
      const v = ruleOutput(t, outputs);
      return { value: multi && !t.aggregation ? [v] : v, trace };
    }
    if (t.aggregation) return { value: t.aggregation === "COUNT" ? 0 : null, trace };
    return { value: multi ? [] : null, trace };
  }

  switch (policy) {
    case "UNIQUE":
      if (matched.length > 1) {
        trace.error = `UNIQUE table, but rules ${matched.map((m) => m.index + 1).join(", ")} all match.`;
        trace.hits = matched.map((m) => m.index);
        return { value: null, trace };
      }
      trace.hits = [matched[0].index];
      return { value: ruleOutput(t, matched[0].outputs), trace };
    case "ANY": {
      const first = ruleOutput(t, matched[0].outputs);
      const differ = matched.find((m) => equal(ruleOutput(t, m.outputs), first) !== true);
      trace.hits = matched.map((m) => m.index);
      if (differ) {
        trace.error = `ANY table, but rules ${matched[0].index + 1} and ${differ.index + 1} give different outputs.`;
        return { value: null, trace };
      }
      return { value: first, trace };
    }
    case "FIRST":
      trace.hits = [matched[0].index];
      return { value: ruleOutput(t, matched[0].outputs), trace };
    case "PRIORITY": {
      const best = [...matched].sort((a, b) => byRank(rank(t, a.outputs), rank(t, b.outputs)) || a.index - b.index)[0];
      trace.hits = [best.index];
      return { value: ruleOutput(t, best.outputs), trace };
    }
    case "RULE ORDER":
      trace.hits = matched.map((m) => m.index);
      return { value: matched.map((m) => ruleOutput(t, m.outputs)), trace };
    case "OUTPUT ORDER": {
      const sorted = [...matched].sort((a, b) => byRank(rank(t, a.outputs), rank(t, b.outputs)) || a.index - b.index);
      trace.hits = sorted.map((m) => m.index);
      return { value: sorted.map((m) => ruleOutput(t, m.outputs)), trace };
    }
    case "COLLECT": {
      trace.hits = matched.map((m) => m.index);
      const values = matched.map((m) => ruleOutput(t, m.outputs));
      if (!t.aggregation) return { value: values, trace };
      if (t.aggregation === "COUNT") return { value: values.length, trace };
      if (!values.every((v) => typeof v === "number")) {
        trace.error = `${t.aggregation} needs numbers, got ${values.map(kindOf).join(", ")}.`;
        return { value: null, trace };
      }
      const nums = values as number[];
      return { value: t.aggregation === "SUM" ? nums.reduce((s, x) => s + x, 0) : t.aggregation === "MIN" ? Math.min(...nums) : Math.max(...nums), trace };
    }
  }
}
