// The basic catalog's functions and the evaluation of dynamic values (literals, @path bindings, @call function calls).
import { getAt, resolvePath } from "./pointer.ts";
import type { Scope, ValidationResult } from "./types.ts";
import { checkAppArgs, type AppFunction } from "./app-functions.ts";
import type { DecisionsLink } from "./decisions.ts";

export class ExpressionError extends Error {
  code: string;
  constructor(message: string, code = "EXPRESSION_ERROR") {
    super(message);
    this.code = code;
  }
}

export interface EvalContext {
  data: unknown;
  scope: Scope;
  locale?: string;
  /** Set while an action runs: only then may functions with side effects (openUrl) run. */
  userActivation?: boolean;
  openUrl?: (url: string) => void;
  /** The app's functions (app-functions.ts). */
  appFunctions?: Record<string, AppFunction>;
  /** Set while an AppCall component runs: only "immediate" app functions may run then. */
  appCall?: boolean;
  /** The surface's decision engine (a Decisions component or the agent's decisionsPatch made one). */
  decisions?: DecisionsLink;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
export const isBinding = (v: unknown): v is { "@path": string } => isObj(v) && typeof v["@path"] === "string";
export const isCall = (v: unknown): v is { "@call": string; args?: Record<string, unknown> } => isObj(v) && typeof v["@call"] === "string";

/** Resolves a dynamic value. Literal objects and arrays are resolved member by member (action contexts hold bindings). */
export function evaluate(value: unknown, ctx: EvalContext): unknown {
  if (isBinding(value)) return getAt(ctx.data, resolvePath(value["@path"], ctx.scope.base));
  if (isCall(value)) return call(value["@call"], value.args ?? {}, ctx);
  if (Array.isArray(value)) return value.map((v) => evaluate(v, ctx));
  if (isObj(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, evaluate(v, ctx)]));
  return value;
}

/** Interpolation to string, as the spec defines it: null / undefined → "", objects → JSON. */
export function toText(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  return JSON.stringify(v);
}

/** A check or boolean may resolve to a ValidationResult; its `valid` field decides. */
export function toBoolean(v: unknown): boolean {
  if (isObj(v) && "valid" in v) return Boolean(v.valid);
  return Boolean(v);
}

const ok: ValidationResult = { valid: true };
const fail = (message?: string): ValidationResult => ({ valid: false, ...(message ? { message } : {}) });
const empty = (v: unknown) => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN);

/** The A2UI regex dialect: Unicode, case-sensitive, search; no backreferences, lookbehind, named groups, \p{…} or inline flags. */
export function a2uiRegex(pattern: string): RegExp {
  if ([...pattern].length > 256) throw new ExpressionError("regex pattern is longer than 256 code points");
  if (/\\[1-9]|\\k<|\(\?<[=!]|\(\?<[A-Za-z]|\\[pP]\{|\(\?[a-z]+[:)]/.test(pattern)) throw new ExpressionError(`regex pattern uses a feature A2UI does not allow: ${pattern}`);
  try {
    return new RegExp(pattern, "u");
  } catch (e) {
    throw new ExpressionError(`invalid regex: ${(e as Error).message}`);
  }
}

type Fn = (args: Record<string, unknown>, ctx: EvalContext) => unknown;

const FUNCTIONS: Record<string, Fn> = {
  required: ({ value }) => (empty(value) ? fail() : ok),
  regex: ({ value, pattern }) => {
    const s = toText(value);
    if ([...s].length > 4096) return fail();
    return a2uiRegex(String(pattern)).test(s) ? ok : fail();
  },
  length: ({ value, min, max }) => {
    const n = [...toText(value)].length;
    return (min === undefined || n >= Number(min)) && (max === undefined || n <= Number(max)) ? ok : fail();
  },
  numeric: ({ value, min, max }) => {
    const n = num(value);
    if (Number.isNaN(n)) return fail();
    return (min === undefined || n >= Number(min)) && (max === undefined || n <= Number(max)) ? ok : fail();
  },
  email: ({ value }) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toText(value)) ? ok : fail()),
  formatString: ({ value }, ctx) => formatString(toText(value), ctx),
  formatNumber: ({ value, decimals, grouping }, ctx) => {
    const d = decimals === undefined ? undefined : Number(decimals);
    return new Intl.NumberFormat(ctx.locale, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: grouping !== false }).format(num(value));
  },
  formatCurrency: ({ value, currency, decimals, grouping }, ctx) => {
    const d = decimals === undefined ? undefined : Number(decimals);
    return new Intl.NumberFormat(ctx.locale, { style: "currency", currency: String(currency), minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: grouping !== false }).format(num(value));
  },
  formatDate: ({ value, format }, ctx) => formatDate(value, String(format), ctx.locale),
  pluralize: (args, ctx) => {
    const cat = new Intl.PluralRules(ctx.locale).select(num(args.value));
    const exact = num(args.value) === 0 && args.zero !== undefined ? args.zero : args[cat];
    return toText(exact ?? args.other);
  },
  openUrl: ({ url }, ctx) => {
    if (!ctx.userActivation) throw new ExpressionError("openUrl may only run from a user action");
    const u = toText(url);
    if (!/^https?:\/\//i.test(u)) throw new ExpressionError(`openUrl only opens http(s) URLs: ${u}`);
    ctx.openUrl?.(u);
    return undefined;
  },
  and: ({ values }) => Array.isArray(values) && values.every(toBoolean),
  or: ({ values }) => Array.isArray(values) && values.some(toBoolean),
  not: ({ value }) => !toBoolean(value),
  // Decision engine (@kit/decisions): read a value; send an event from a Button or an AppCall.
  decide: ({ name, inputs }, ctx) => {
    if (!ctx.decisions) throw new ExpressionError("decide needs a decision graph on this surface: add a Decisions component.");
    if (typeof name !== "string") throw new ExpressionError("decide needs a name.", "INVALID_FUNCTION_CALL");
    if (inputs !== undefined && (!inputs || typeof inputs !== "object" || Array.isArray(inputs))) throw new ExpressionError("decide: inputs is an object.", "INVALID_FUNCTION_CALL");
    return ctx.decisions.get(name, inputs as Record<string, unknown> | undefined);
  },
  emit: ({ event, data }, ctx) => {
    if (!ctx.userActivation && !ctx.appCall) throw new ExpressionError("emit runs from a Button's action or an AppCall component.", "INVALID_FUNCTION_CALL");
    if (!ctx.decisions) throw new ExpressionError("emit needs a decision graph on this surface: add a Decisions component.");
    if (typeof event !== "string" || !event) throw new ExpressionError("emit needs an event name.", "INVALID_FUNCTION_CALL");
    ctx.decisions.send(event, data ?? null, { actor: ctx.userActivation ? "user" : "agent", userActivation: !!ctx.userActivation });
    return undefined;
  },
};

export const FUNCTION_NAMES = Object.keys(FUNCTIONS);

export function call(name: string, rawArgs: Record<string, unknown>, ctx: EvalContext): unknown {
  if (name === "@index") {
    if (ctx.scope.index === undefined) throw new ExpressionError("@index is only valid inside a template");
    return ctx.scope.index + Number((rawArgs as { offset?: number }).offset ?? 0);
  }
  const fn = FUNCTIONS[name] as Fn | undefined;
  const app = fn ? undefined : ctx.appFunctions?.[name];
  if (!fn && !app) throw new ExpressionError(`unknown function "${name}"`, "INVALID_FUNCTION_CALL");
  const args = Object.fromEntries(Object.entries(rawArgs).map(([k, v]) => [k, evaluate(v, ctx)]));
  if (fn) return fn(args, ctx);
  // App functions run only from a Button's action (the user pressed) or, if "immediate", from an AppCall component;
  // never while a value is drawn, so a binding cannot fire them on every render.
  if (!ctx.userActivation && !(ctx.appCall && app!.when === "immediate"))
    throw new ExpressionError(
      app!.when === "userAction" ? `${name} runs only when the user presses: put it in a Button's action.` : `${name} runs from a Button's action or an AppCall component.`,
      "INVALID_FUNCTION_CALL",
    );
  const problems = checkAppArgs(name, app!, args);
  if (problems.length) throw new ExpressionError(problems.join(" "), "INVALID_FUNCTION_CALL");
  app!.run(args);
  return undefined;
}

// ---- formatString ---------------------------------------------------------------
// "${/user/name} has ${count} items", "${formatDate(value:${/when}, format:'d MMMM')}", "\${literal}".

export function formatString(template: string, ctx: EvalContext): string {
  let out = "";
  let i = 0;
  while (i < template.length) {
    if (template[i] === "\\" && template.startsWith("${", i + 1)) {
      out += "${";
      i += 3;
    } else if (template.startsWith("${", i)) {
      const end = matchBrace(template, i + 1);
      out += toText(parseExpr(template.slice(i + 2, end).trim(), ctx));
      i = end + 1;
    } else out += template[i++];
  }
  return out;
}

function matchBrace(s: string, open: number): number {
  let depth = 0;
  let quote = false;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "'" && s[i - 1] !== "\\") quote = !quote;
    if (quote) continue;
    if (s[i] === "{") depth++;
    if (s[i] === "}" && --depth === 0) return i;
  }
  throw new ExpressionError(`unclosed \${ in "${s}"`);
}

function parseExpr(expr: string, ctx: EvalContext): unknown {
  const callMatch = /^([A-Za-z_@][\w@]*)\s*\(([\s\S]*)\)$/.exec(expr);
  if (callMatch) {
    const args: Record<string, unknown> = {};
    for (const part of splitArgs(callMatch[2])) {
      const named = /^([A-Za-z_]\w*)\s*:\s*([\s\S]+)$/.exec(part);
      const [k, v] = named ? [named[1], named[2]] : ["value", part];
      args[k] = parseValue(v.trim(), ctx);
    }
    return call(callMatch[1], Object.fromEntries(Object.entries(args).map(([k, v]) => [k, v])), { ...ctx });
  }
  return getAt(ctx.data, resolvePath(expr, ctx.scope.base));
}

function parseValue(v: string, ctx: EvalContext): unknown {
  if (v.startsWith("${") && v.endsWith("}")) return parseExpr(v.slice(2, -1).trim(), ctx);
  if (v.startsWith("'") && v.endsWith("'")) return v.slice(1, -1).replace(/\\'/g, "'");
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if (v === "true" || v === "false") return v === "true";
  return parseExpr(v, ctx);
}

function splitArgs(s: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = false;
  let cur = "";
  for (const ch of s) {
    if (ch === "'") quote = !quote;
    if (!quote && (ch === "{" || ch === "(")) depth++;
    if (!quote && (ch === "}" || ch === ")")) depth--;
    if (!quote && depth === 0 && ch === ",") {
      parts.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

// ---- formatDate (Unicode TR35 subset) ---------------------------------------------

export function formatDate(value: unknown, format: string, locale?: string): string {
  const d = value instanceof Date ? value : new Date(toText(value));
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  const part = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, opts).format(d);
  const tokens: Record<string, () => string> = {
    yyyy: () => String(d.getFullYear()),
    yy: () => pad(d.getFullYear() % 100),
    MMMM: () => part({ month: "long" }),
    MMM: () => part({ month: "short" }),
    MM: () => pad(d.getMonth() + 1),
    M: () => String(d.getMonth() + 1),
    dd: () => pad(d.getDate()),
    d: () => String(d.getDate()),
    EEEE: () => part({ weekday: "long" }),
    EEE: () => part({ weekday: "short" }),
    HH: () => pad(d.getHours()),
    H: () => String(d.getHours()),
    hh: () => pad(d.getHours() % 12 || 12),
    h: () => String(d.getHours() % 12 || 12),
    mm: () => pad(d.getMinutes()),
    ss: () => pad(d.getSeconds()),
    a: () => (d.getHours() < 12 ? "AM" : "PM"),
  };
  return format.replace(/'([^']*)'|yyyy|yy|MMMM|MMM|MM|M|dd|d|EEEE|EEE|HH|H|hh|h|mm|ss|a/g, (m, lit) => (lit !== undefined ? lit : tokens[m]()));
}
