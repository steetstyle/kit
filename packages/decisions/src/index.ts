export * from "./types.ts";
export {
  evaluate,
  parseExpression,
  parseUnaryTests,
  testInput,
  freeNames,
  toFeel,
  fromFeel,
  FeelDate,
  FeelDuration,
  FeelSyntaxError,
  BUILTIN_NAMES,
  type FeelValue,
  type FeelEnv,
} from "./feel.ts";
export { evaluateTable, type TableTrace, type RuleTrace } from "./table.ts";
export { analyse, merge, graphView, type GraphView, type ViewNode, type ViewEdge, type Structure, type Merged } from "./graph.ts";
export {
  DecisionEngine,
  matchesEvent,
  runTests,
  type EngineOptions,
  type HostFunction,
  type CallContext,
  type EventInfo,
  type AbortSignalLike,
  type Timers,
  type JournalEntry,
  type JournalKind,
  type ApplyResult,
  type Changes,
  type TestFailure,
  type Explanation,
  type ExplainedTable,
  type Inspection,
  type LiveView,
} from "./engine.ts";
export { describeDecisionLanguage, decisionGraphSchema } from "./describe.ts";

import { analyse, merge } from "./graph.ts";
import type { DecisionGraph, Problem } from "./types.ts";
/** Checks a graph (or several modules) without running it. */
export function checkGraph(graph: DecisionGraph | Record<string, DecisionGraph>, options: { modules?: boolean } = {}): Problem[] {
  const problems: Problem[] = [];
  const modules = options.modules ? new Map(Object.entries(graph as Record<string, DecisionGraph>)) : new Map([["main", graph as DecisionGraph]]);
  analyse(merge(modules, problems), problems);
  return problems;
}
