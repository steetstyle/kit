// A2UI on top of @kit/decisions. The engine is not part of A2UI: the renderer only hosts one per surface, feeds it
// the data model and the user's events, and lets the agent manage it.
//
// What the agent uses (all standard A2UI v1.0, no new common properties):
// - a `Decisions` component carries a graph module (its id is the module name);
// - `Show` {when, child, else?} draws a child by a condition, usually {"@call": "decide", ...};
// - catalog functions `decide` (read a decision in any dynamic property) and `emit` (send an event from a Button);
// - agent-only functions over callRendererFunction to inspect, explain, simulate and patch the graph.
import { DecisionEngine, describeDecisionLanguage, type Actor, type HostFunction, type Operation } from "@kit/decisions";
import { checkAppArgs, type AppFunction } from "./app-functions.ts";
import { ExpressionError } from "./functions.ts";
import { getAt, setAt } from "./pointer.ts";
import type { Surface } from "./types.ts";

/** What the renderer's functions (decide, emit) need from a surface's engine. */
export interface DecisionsLink {
  get(name: string, inputs?: Record<string, unknown>): unknown;
  send(event: string, data: unknown, options: { actor: Actor; userActivation: boolean }): void;
}

export function decisionsLink(engine: DecisionEngine): DecisionsLink {
  return {
    get: (name, inputs) => {
      if (!engine.names().has(name)) throw new ExpressionError(`decide: no input or decision is named "${name}". Known: ${[...engine.names().keys()].join(", ") || "none"}.`);
      return inputs && Object.keys(inputs).length ? engine.evaluate(name, { inputs })[name] : engine.get(name);
    },
    send: (event, data, options) => engine.send(event, data, options),
  };
}

export interface SurfaceEngineHost {
  surface: () => Surface | undefined;
  locale?: string;
  now: () => number;
  appFunction: (name: string) => AppFunction | undefined;
  /** Sends an action to the agent (the sendToAgent function of the graph). */
  toAgent: (name: string, context: Record<string, unknown>) => void;
  /** The surface changed (data written, values changed): redraw. */
  changed: () => void;
}

/** One engine for one surface: inputs with a `source` read and write the surface's data model. */
export function createSurfaceEngine(host: SurfaceEngineHost): DecisionEngine {
  const fn = (name: string): HostFunction | undefined => {
    if (name === "sendToAgent")
      return (args) => {
        const event = String(args.name ?? "");
        if (!event) throw new Error("sendToAgent needs a name.");
        host.toAgent(event, (args.context && typeof args.context === "object" ? args.context : {}) as Record<string, unknown>);
      };
    const app = host.appFunction(name);
    if (!app) return undefined;
    return (args, ctx) => {
      // The same rule as Buttons and AppCalls: what changes something needs the user's own gesture.
      if (app.when !== "immediate" && !ctx.event.userActivation) throw new Error(`${name} runs only right after the user presses (an emit from a Button), not from ${ctx.event.name || "this event"}.`);
      const problems = checkAppArgs(name, app, args);
      if (problems.length) throw new Error(problems.join(" "));
      return app.run(args);
    };
  };
  let engine!: DecisionEngine;
  engine = new DecisionEngine({
    locale: host.locale,
    now: host.now,
    functions: fn,
    read: (path) => {
      const s = host.surface();
      return s ? getAt(s.data, path) : undefined;
    },
    write: (path, value) => {
      const s = host.surface();
      if (!s) return;
      s.data = setAt(s.data, path, value);
      engine.dataChanged([path], { actor: "engine" });
    },
  });
  engine.subscribe(host.changed);
  return engine;
}

type AgentFunction = (engine: DecisionEngine, args: Record<string, unknown>) => unknown;
const obj = (v: unknown, name: string): Record<string, unknown> | undefined => {
  if (v === undefined) return undefined;
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new ExpressionError(`${name} is an object.`, "INVALID_FUNCTION_CALL");
  return v as Record<string, unknown>;
};
const str = (v: unknown, name: string): string => {
  if (typeof v !== "string" || !v) throw new ExpressionError(`${name} is a non-empty string.`, "INVALID_FUNCTION_CALL");
  return v;
};

/**
 * Functions only the agent calls (callRendererFunction → rendererFunctionResponse); in the catalog with
 * allowedCallers "agentOnly". Each takes a surfaceId: one decision graph per surface.
 */
export const DECISION_AGENT_FUNCTIONS: Record<string, { description: string; args: Record<string, string>; run: AgentFunction }> = {
  decisionsDescribe: {
    description: "The decision language: graph format, FEEL, events, effects and operations.",
    args: {},
    run: () => describeDecisionLanguage(),
  },
  decisionsInspect: {
    description: "The whole graph with its revision, every value, the rules and machines, pending timers and calls.",
    args: {},
    run: (e) => e.inspect({ actor: "agent" }),
  },
  decisionsPatch: {
    description: "Changes the graph atomically: {baseRevision, ops}. A stale revision is a conflict; problems or failing tests reject the whole change.",
    args: { baseRevision: "number, the revision you read", ops: "operations (see decisionsDescribe)" },
    run: (e, a) => {
      if (typeof a.baseRevision !== "number") throw new ExpressionError("baseRevision is the revision you read (decisionsInspect).", "INVALID_FUNCTION_CALL");
      if (!Array.isArray(a.ops)) throw new ExpressionError("ops is a list of operations.", "INVALID_FUNCTION_CALL");
      const since = e.journal().at(-1)?.seq ?? 0;
      const result = e.apply(a.ops as Operation[], { baseRevision: a.baseRevision, actor: "agent" });
      return { ...result, journal: e.journal(since) };
    },
  },
  decisionsExplain: {
    description: "Why a value is what it is: the decision tree down to the inputs, with the table rules that matched. inputs replaces some inputs for this answer only.",
    args: { name: "string", inputs: "object, optional" },
    run: (e, a) => {
      const name = str(a.name, "name");
      const x = e.explain(name, { inputs: obj(a.inputs, "inputs"), actor: "agent" });
      if (!x) throw new ExpressionError(`Nothing is named "${name}".`, "INVALID_FUNCTION_CALL");
      return x;
    },
  },
  decisionsEvaluate: {
    description: "Values of names with some inputs replaced; nothing changes (what-if).",
    args: { names: "string or list of strings", inputs: "object, optional" },
    run: (e, a) => {
      const names = Array.isArray(a.names) ? a.names.map((n) => str(n, "names[]")) : [str(a.names, "names")];
      return e.evaluate(names, { inputs: obj(a.inputs, "inputs"), actor: "agent" });
    },
  },
  decisionsSend: {
    description: "Sends an event to the graph as the agent and runs it to completion; returns what happened.",
    args: { event: "string", data: "any, optional" },
    run: (e, a) => {
      const since = e.journal().at(-1)?.seq ?? 0;
      e.send(str(a.event, "event"), a.data, { actor: "agent" });
      return { journal: e.journal(since) };
    },
  },
  decisionsJournal: {
    description: "What happened, oldest first: patches, events, fired rules, set inputs, changed decisions, calls. since is the last seq you saw.",
    args: { since: "number, optional" },
    run: (e, a) => e.journal(typeof a.since === "number" ? a.since : 0),
  },
};

/** Catalog text for the agent: the components, functions and the decision language. */
export function describeDecisions(): string {
  const fns = Object.entries(DECISION_AGENT_FUNCTIONS)
    .map(([k, f]) => `- ${k}(${Object.entries(f.args).map(([a, d]) => `${a}: ${d}`).join(", ")}): ${f.description}`)
    .join("\n");
  return [
    "Decisions (a decision engine per surface; decisions, rules and state machines that drive what is shown):",
    '- Put a graph in a Decisions component: {"id": "kurallar", "component": "Decisions", "graph": {...}}. Inputs with "source": "/path" read and write the data model.',
    '- Read a value anywhere a property is dynamic: {"@call": "decide", "args": {"name": "kargoUcretsiz"}}; add "inputs": {...} to ask for one list item ({"@path": "fiyat"}).',
    '- Show or hide by it: {"component": "Show", "when": {"@call": "decide", "args": {"name": "kurumsal"}}, "child": "vergiAlani", "else": "bilgi"}.',
    '- Send an event from a Button: "action": {"functionCall": {"@call": "emit", "args": {"event": "kuponUygula", "data": {"kod": {"@path": "/kupon"}}}}}.',
    "- The graph may call the app's functions and sendToAgent {name, context} (an action to you). Functions that change something run only in the step a user's emit started.",
    `Agent-only functions (callRendererFunction with "catalogId" of this catalog and the surfaceId; the answer is a rendererFunctionResponse):`,
    fns,
    "",
    describeDecisionLanguage(),
  ].join("\n");
}
