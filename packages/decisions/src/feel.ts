// FEEL (Friendly Enough Expression Language, OMG DMN 1.5 §10) as far as a UI decision engine needs it:
// all of S-FEEL (DMN §9: simple expressions and simple unary tests, conformance level 2) plus lists, contexts,
// ranges, filters, `if`, `for`, `some` / `every`, `in`, `between` and the common built-in functions.
//
// Semantics follow FEEL: errors and type mismatches give null instead of throwing; `and` / `or` are three-valued;
// `x = null` is true only for null; list indexes start at 1. Deliberate limits (documented in docs/decisions.md):
// variable names have no spaces (built-in names like `string length` do), no user-defined functions, no
// date-time / time values (date and day-time duration only). Expressions are size- and step-limited, so an
// agent's expression cannot hang the UI.

/* ── Values ── */

export class FeelDate {
  readonly iso: string;
  /** Days since 1970-01-01 (UTC), for ordering and arithmetic. */
  readonly days: number;
  constructor(iso: string, days: number) {
    this.iso = iso;
    this.days = days;
  }
  toJSON() {
    return this.iso;
  }
  toString() {
    return this.iso;
  }
}

export class FeelDuration {
  /** Whole days (P3D, P2W); FEEL day-time durations, limited to days. */
  readonly days: number;
  constructor(days: number) {
    this.days = days;
  }
  toJSON() {
    return `P${this.days}D`;
  }
  toString() {
    return this.toJSON();
  }
}

export interface FeelRange {
  kind: "range";
  start: FeelValue;
  end: FeelValue;
  startIncluded: boolean;
  endIncluded: boolean;
}

export type FeelValue = null | boolean | number | string | FeelDate | FeelDuration | FeelRange | FeelValue[] | { [key: string]: FeelValue };

const isRange = (v: unknown): v is FeelRange => !!v && typeof v === "object" && (v as FeelRange).kind === "range" && "startIncluded" in (v as object);
const isContext = (v: unknown): v is Record<string, FeelValue> =>
  !!v && typeof v === "object" && !Array.isArray(v) && !(v instanceof FeelDate) && !(v instanceof FeelDuration) && !isRange(v);

function makeDate(y: number, m: number, d: number): FeelDate | null {
  const t = Date.UTC(y, m - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) return null;
  return new FeelDate(`${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, Math.round(t / 86400000));
}
export function parseDate(s: string): FeelDate | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  return m ? makeDate(+m[1], +m[2], +m[3]) : null;
}
const dateFromDays = (days: number) => {
  const d = new Date(days * 86400000);
  return makeDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
function parseDuration(s: string): FeelDuration | null {
  const m = /^(-)?P(?:(\d+)W|(\d+)D)$/.exec(s.trim());
  if (!m) return null;
  const days = m[2] ? +m[2] * 7 : +m[3];
  return new FeelDuration(m[1] ? -days : days);
}

/** A JSON value from the host (data model, agent) as a FEEL value: ISO dates stay strings until date() is applied. */
export function toFeel(v: unknown): FeelValue {
  if (v === undefined || v === null) return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" || typeof v === "boolean") return v;
  if (v instanceof FeelDate || v instanceof FeelDuration) return v;
  if (Array.isArray(v)) return v.map(toFeel);
  if (typeof v === "object") {
    if (isRange(v)) return v;
    const out: Record<string, FeelValue> = {};
    for (const [k, x] of Object.entries(v as object)) out[k] = toFeel(x);
    return out;
  }
  return null;
}

/** A FEEL value as plain JSON for the host: dates and durations as ISO strings. */
export function fromFeel(v: FeelValue): unknown {
  if (v instanceof FeelDate || v instanceof FeelDuration) return v.toJSON();
  if (Array.isArray(v)) return v.map(fromFeel);
  if (isRange(v)) return { start: fromFeel(v.start), end: fromFeel(v.end), startIncluded: v.startIncluded, endIncluded: v.endIncluded };
  if (isContext(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fromFeel(x)]));
  return v;
}

/* ── Tokens ── */

type TokType = "num" | "str" | "name" | "punct" | "eof";
interface Tok {
  t: TokType;
  v: string;
  at: number;
}

export class FeelSyntaxError extends Error {
  readonly at: number;
  constructor(message: string, at: number) {
    super(`${message} (at ${at + 1})`);
    this.at = at;
  }
}

const MAX_SOURCE = 4000;
const PUNCT = ["**", "..", "<=", ">=", "!=", "(", ")", "[", "]", "{", "}", ",", ".", ":", "+", "-", "*", "/", "=", "<", ">"];
const NAME_START = /[\p{L}_$?]/u;
const NAME_PART = /[\p{L}\p{N}_$?']/u;

function tokenize(src: string): Tok[] {
  if (src.length > MAX_SOURCE) throw new FeelSyntaxError(`Expression longer than ${MAX_SOURCE} characters`, MAX_SOURCE);
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (/[0-9]/.test(c) || (c === "." && /[0-9]/.test(src[i + 1] ?? ""))) {
      // "1..5": a dot followed by another dot belongs to the range, so the fraction needs a digit after the dot.
      const text = /^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i))![0];
      out.push({ t: "num", v: text, at: i });
      i += text.length;
      continue;
    }
    if (c === '"') {
      let s = "";
      let j = i + 1;
      for (; j < src.length && src[j] !== '"'; j++) {
        if (src[j] === "\\") {
          const n = src[++j];
          if (n === "u") {
            s += String.fromCharCode(parseInt(src.slice(j + 1, j + 5), 16));
            j += 4;
          } else s += n === "n" ? "\n" : n === "t" ? "\t" : n === "r" ? "\r" : n;
        } else s += src[j];
      }
      if (j >= src.length) throw new FeelSyntaxError("Unclosed string", i);
      out.push({ t: "str", v: s, at: i });
      i = j + 1;
      continue;
    }
    if (NAME_START.test(c)) {
      let j = i + 1;
      while (j < src.length && NAME_PART.test(src[j])) j++;
      out.push({ t: "name", v: src.slice(i, j), at: i });
      i = j;
      continue;
    }
    const p = PUNCT.find((x) => src.startsWith(x, i));
    if (!p) throw new FeelSyntaxError(`Unexpected "${c}"`, i);
    out.push({ t: "punct", v: p, at: i });
    i += p.length;
  }
  out.push({ t: "eof", v: "", at: src.length });
  return out;
}

/* ── AST ── */

export type Node =
  | { k: "lit"; v: FeelValue }
  | { k: "name"; name: string; at: number }
  | { k: "input" } // `?` in unary tests
  | { k: "path"; of: Node; key: string }
  | { k: "filter"; of: Node; by: Node }
  | { k: "call"; fn: string; args: Node[]; at: number }
  | { k: "un"; op: "-"; a: Node }
  | { k: "bin"; op: string; a: Node; b: Node }
  | { k: "between"; v: Node; lo: Node; hi: Node }
  | { k: "in"; v: Node; tests: Test[] }
  | { k: "if"; c: Node; t: Node; e: Node }
  | { k: "list"; items: Node[] }
  | { k: "ctx"; entries: [string, Node][] }
  | { k: "range"; lo: Node; hi: Node; loIn: boolean; hiIn: boolean }
  | { k: "for"; vars: [string, Node][]; ret: Node }
  | { k: "quant"; every: boolean; vars: [string, Node][]; sat: Node };

/** One unary test: compares the input with an endpoint, a range, a value (equality or list membership) or a boolean with `?`. */
export type Test =
  | { k: "cmp"; op: "<" | "<=" | ">" | ">=" | "=" | "!="; v: Node }
  | { k: "range"; r: Node }
  | { k: "expr"; v: Node }
  | { k: "bool"; v: Node }
  | { k: "not"; tests: Test[] };

/** Parsed unary tests: `-` (anything) or a disjunction. */
export type UnaryTests = { any: true } | { any: false; tests: Test[] };

/* ── Parser ── */

/** FEEL built-in functions (names with spaces are written as FEEL writes them). */
export const BUILTIN_NAMES = [
  "not", "string length", "substring", "substring before", "substring after", "upper case", "lower case", "contains", "starts with",
  "ends with", "matches", "replace", "split", "string join", "string", "number", "list contains", "count", "min", "max", "sum", "mean",
  "product", "all", "any", "sublist", "append", "concatenate", "index of", "distinct values", "flatten", "reverse", "union", "abs",
  "floor", "ceiling", "decimal", "round", "modulo", "odd", "even", "sqrt", "date", "today", "duration", "day of week", "get value",
  "is defined", "is null",
];
const BUILTIN_SET = new Set(BUILTIN_NAMES);
const MAX_BUILTIN_WORDS = 3;
const KEYWORDS = new Set(["and", "or", "if", "then", "else", "for", "in", "return", "some", "every", "satisfies", "between", "true", "false", "null"]);

class Parser {
  i = 0;
  /** While reading a range's end: "[" closes the range (]1..5[), it does not start a filter. */
  noFilter = false;
  toks: Tok[];
  constructor(src: string) {
    this.toks = tokenize(src);
  }
  peek(o = 0) {
    return this.toks[Math.min(this.i + o, this.toks.length - 1)];
  }
  next() {
    return this.toks[this.i++];
  }
  is(v: string, o = 0) {
    const t = this.peek(o);
    return (t.t === "punct" || t.t === "name") && t.v === v;
  }
  eat(v: string) {
    if (!this.is(v)) {
      const t = this.peek();
      throw new FeelSyntaxError(`Expected "${v}" but found ${t.t === "eof" ? "the end" : `"${t.v}"`}`, t.at);
    }
    return this.next();
  }
  end() {
    const t = this.peek();
    if (t.t !== "eof") throw new FeelSyntaxError(`Unexpected "${t.v}"`, t.at);
  }

  expression(): Node {
    if (this.is("if")) {
      this.next();
      const c = this.expression();
      this.eat("then");
      const t = this.expression();
      this.eat("else");
      return { k: "if", c, t, e: this.expression() };
    }
    if (this.is("for") && this.peek(1).t === "name" && this.is("in", 2)) {
      this.next();
      const vars = this.iterators();
      this.eat("return");
      return { k: "for", vars, ret: this.expression() };
    }
    if ((this.is("some") || this.is("every")) && this.peek(1).t === "name" && this.is("in", 2)) {
      const every = this.next().v === "every";
      const vars = this.iterators();
      this.eat("satisfies");
      return { k: "quant", every, vars, sat: this.expression() };
    }
    return this.disjunction();
  }
  iterators(): [string, Node][] {
    const vars: [string, Node][] = [];
    do {
      const n = this.next();
      if (n.t !== "name") throw new FeelSyntaxError("Expected a name", n.at);
      this.eat("in");
      vars.push([n.v, this.iterationSource()]);
    } while (this.is(",") && this.next());
    return vars;
  }
  /** `for i in 1..3` allows a bare range. */
  iterationSource(): Node {
    const lo = this.disjunction();
    if (this.is("..")) {
      this.next();
      return { k: "range", lo, hi: this.disjunction(), loIn: true, hiIn: true };
    }
    return lo;
  }
  disjunction(): Node {
    let a = this.conjunction();
    while (this.is("or")) {
      this.next();
      a = { k: "bin", op: "or", a, b: this.conjunction() };
    }
    return a;
  }
  conjunction(): Node {
    let a = this.comparison();
    while (this.is("and")) {
      this.next();
      a = { k: "bin", op: "and", a, b: this.comparison() };
    }
    return a;
  }
  comparison(): Node {
    const a = this.additive();
    const t = this.peek();
    if (t.t === "punct" && ["=", "!=", "<", "<=", ">", ">="].includes(t.v)) {
      this.next();
      return { k: "bin", op: t.v, a, b: this.additive() };
    }
    if (this.is("between")) {
      this.next();
      const lo = this.additive();
      this.eat("and");
      return { k: "between", v: a, lo, hi: this.additive() };
    }
    if (this.is("in")) {
      this.next();
      // `x in (a, b)` is a list of tests; `x in (1..5)` a range; anything else one positive test.
      if (this.is("(") && !this.rangeAhead()) {
        this.next();
        const tests = this.testList(")");
        this.eat(")");
        return { k: "in", v: a, tests };
      }
      return { k: "in", v: a, tests: [this.positiveTest()] };
    }
    return a;
  }
  /** True when the parenthesis at the cursor opens a range such as (1..5). */
  rangeAhead(): boolean {
    let depth = 0;
    for (let j = this.i; j < this.toks.length; j++) {
      const t = this.toks[j];
      if (t.t !== "punct") continue;
      if (["(", "[", "{"].includes(t.v)) depth++;
      else if ([")", "]", "}"].includes(t.v)) {
        depth--;
        if (depth <= 0) return false;
      } else if (depth === 1 && t.v === "..") return true;
      else if (depth === 1 && t.v === ",") return false;
    }
    return false;
  }
  additive(): Node {
    let a = this.multiplicative();
    while (this.is("+") || this.is("-")) {
      const op = this.next().v;
      a = { k: "bin", op, a, b: this.multiplicative() };
    }
    return a;
  }
  multiplicative(): Node {
    let a = this.exponent();
    while (this.is("*") || this.is("/")) {
      const op = this.next().v;
      a = { k: "bin", op, a, b: this.exponent() };
    }
    return a;
  }
  exponent(): Node {
    const a = this.unary();
    if (this.is("**")) {
      this.next();
      return { k: "bin", op: "**", a, b: this.exponent() };
    }
    return a;
  }
  unary(): Node {
    if (this.is("-")) {
      this.next();
      return { k: "un", op: "-", a: this.unary() };
    }
    return this.postfix(this.primary());
  }
  postfix(n: Node): Node {
    for (;;) {
      if (this.is(".") && this.peek(1).t === "name") {
        this.next();
        n = { k: "path", of: n, key: this.next().v };
      } else if (this.is("[") && !this.noFilter) {
        this.next();
        const by = this.expression();
        this.eat("]");
        n = { k: "filter", of: n, by };
      } else return n;
    }
  }
  primary(): Node {
    const t = this.peek();
    if (t.t === "num") {
      this.next();
      return { k: "lit", v: Number(t.v) };
    }
    if (t.t === "str") {
      this.next();
      return { k: "lit", v: t.v };
    }
    if (t.t === "punct") {
      if (t.v === "(") {
        this.next();
        const a = this.expression();
        if (this.is("..")) return this.rangeRest(a, false);
        this.eat(")");
        return a;
      }
      if (t.v === "[") {
        this.next();
        if (this.is("]")) {
          this.next();
          return { k: "list", items: [] };
        }
        const first = this.expression();
        if (this.is("..")) return this.rangeRest(first, true);
        const items = [first];
        while (this.is(",")) {
          this.next();
          items.push(this.expression());
        }
        this.eat("]");
        return { k: "list", items };
      }
      if (t.v === "]") {
        // ]1..5[ : open start
        this.next();
        return this.rangeRest(this.expression(), false);
      }
      if (t.v === "{") {
        this.next();
        const entries: [string, Node][] = [];
        while (!this.is("}")) {
          const key = this.next();
          if (key.t !== "name" && key.t !== "str") throw new FeelSyntaxError("Expected a context key", key.at);
          this.eat(":");
          entries.push([key.v, this.expression()]);
          if (!this.is(",")) break;
          this.next();
        }
        this.eat("}");
        return { k: "ctx", entries };
      }
    }
    if (t.t === "name") {
      if (t.v === "true" || t.v === "false") {
        this.next();
        return { k: "lit", v: t.v === "true" };
      }
      if (t.v === "null") {
        this.next();
        return { k: "lit", v: null };
      }
      if (t.v === "?") {
        this.next();
        return { k: "input" };
      }
      // Built-in names may have spaces: take the longest run of words that names one and is followed by "(".
      for (let n = MAX_BUILTIN_WORDS; n >= 1; n--) {
        const words = this.toks.slice(this.i, this.i + n);
        if (words.length < n || words.some((w) => w.t !== "name")) continue;
        const name = words.map((w) => w.v).join(" ");
        if (BUILTIN_SET.has(name) && this.is("(", n)) {
          this.i += n;
          this.eat("(");
          const args: Node[] = [];
          while (!this.is(")")) {
            args.push(this.expression());
            if (!this.is(",")) break;
            this.next();
          }
          this.eat(")");
          return { k: "call", fn: name, args, at: t.at };
        }
      }
      if (KEYWORDS.has(t.v)) throw new FeelSyntaxError(`Unexpected "${t.v}"`, t.at);
      this.next();
      if (this.is("(")) throw new FeelSyntaxError(`Unknown function "${t.v}"`, t.at);
      return { k: "name", name: t.v, at: t.at };
    }
    throw new FeelSyntaxError(t.t === "eof" ? "Unexpected end" : `Unexpected "${t.v}"`, t.at);
  }
  rangeRest(lo: Node, loIn: boolean): Node {
    this.eat("..");
    const was = this.noFilter;
    this.noFilter = true;
    const hi = this.additive();
    this.noFilter = was;
    const close = this.next();
    if (close.v !== "]" && close.v !== ")" && close.v !== "[") throw new FeelSyntaxError('Expected "]", ")" or "[" to close the range', close.at);
    return { k: "range", lo, hi, loIn, hiIn: close.v === "]" };
  }

  /* Unary tests */
  unaryTests(): UnaryTests {
    if (this.is("-") && this.peek(1).t === "eof") {
      this.next();
      return { any: true };
    }
    const tests = this.testList();
    this.end();
    return { any: false, tests };
  }
  testList(stop?: string): Test[] {
    const tests = [this.test()];
    while (this.is(",")) {
      this.next();
      if (stop && this.is(stop)) break;
      tests.push(this.test());
    }
    return tests;
  }
  test(): Test {
    if (this.is("not") && this.is("(", 1)) {
      this.next();
      this.next();
      const tests = this.testList(")");
      this.eat(")");
      return { k: "not", tests };
    }
    return this.positiveTest();
  }
  positiveTest(): Test {
    const t = this.peek();
    if (t.t === "punct" && ["<", "<=", ">", ">=", "=", "!="].includes(t.v)) {
      this.next();
      return { k: "cmp", op: t.v as "<", v: this.additive() };
    }
    const v = this.expression();
    if (v.k === "range") return { k: "range", r: v };
    return usesInput(v) ? { k: "bool", v } : { k: "expr", v };
  }
}

function usesInput(n: Node): boolean {
  switch (n.k) {
    case "input":
      return true;
    case "lit":
    case "name":
      return false;
    case "path":
      return usesInput(n.of);
    case "filter":
      return usesInput(n.of) || usesInput(n.by);
    case "call":
      return n.args.some(usesInput);
    case "un":
      return usesInput(n.a);
    case "bin":
      return usesInput(n.a) || usesInput(n.b);
    case "between":
      return usesInput(n.v) || usesInput(n.lo) || usesInput(n.hi);
    case "in":
      return usesInput(n.v);
    case "if":
      return usesInput(n.c) || usesInput(n.t) || usesInput(n.e);
    case "list":
      return n.items.some(usesInput);
    case "ctx":
      return n.entries.some(([, e]) => usesInput(e));
    case "range":
      return usesInput(n.lo) || usesInput(n.hi);
    case "for":
      return n.vars.some(([, e]) => usesInput(e)) || usesInput(n.ret);
    case "quant":
      return n.vars.some(([, e]) => usesInput(e)) || usesInput(n.sat);
  }
}

const exprCache = new Map<string, Node>();
const testCache = new Map<string, UnaryTests>();
const remember = <T,>(cache: Map<string, T>, key: string, make: () => T): T => {
  const hit = cache.get(key);
  if (hit) return hit;
  const v = make();
  if (cache.size > 2000) cache.clear();
  cache.set(key, v);
  return v;
};

/** Parses a FEEL expression (throws FeelSyntaxError with the position). */
export function parseExpression(src: string): Node {
  return remember(exprCache, src, () => {
    const p = new Parser(src);
    const n = p.expression();
    p.end();
    return n;
  });
}

/** Parses the unary tests of a decision table input entry: "-", "< 10", "[1..5]", "\"a\", \"b\"", "not(3)", "? > x". */
export function parseUnaryTests(src: string): UnaryTests {
  return remember(testCache, src, () => (src.trim() === "" ? { any: true } : new Parser(src).unaryTests()));
}

/* ── Free names (the dependency graph reads them) ── */

/** Names an expression reads from its scope, without built-ins and names it binds itself (for, some, filters, contexts). */
export function freeNames(n: Node, bound: ReadonlySet<string> = new Set(), out = new Set<string>()): Set<string> {
  const rec = (x: Node, b = bound) => freeNames(x, b, out);
  switch (n.k) {
    case "name":
      if (!bound.has(n.name)) out.add(n.name);
      break;
    case "path":
      rec(n.of);
      break;
    case "filter": {
      rec(n.of);
      // Inside a filter, `item` and the item's own keys are in scope; other names still come from outside.
      rec(n.by, new Set([...bound, "item"]));
      break;
    }
    case "call":
      n.args.forEach((a) => rec(a));
      break;
    case "un":
      rec(n.a);
      break;
    case "bin":
      rec(n.a);
      rec(n.b);
      break;
    case "between":
      rec(n.v);
      rec(n.lo);
      rec(n.hi);
      break;
    case "in":
      rec(n.v);
      n.tests.forEach((t) => testNames(t, bound, out));
      break;
    case "if":
      rec(n.c);
      rec(n.t);
      rec(n.e);
      break;
    case "list":
      n.items.forEach((a) => rec(a));
      break;
    case "ctx": {
      const b = new Set(bound);
      for (const [k, e] of n.entries) {
        rec(e, b);
        b.add(k);
      }
      break;
    }
    case "range":
      rec(n.lo);
      rec(n.hi);
      break;
    case "for":
    case "quant": {
      const b = new Set(bound);
      for (const [name, src] of n.vars) {
        rec(src, b);
        b.add(name);
      }
      if (n.k === "for") {
        b.add("partial");
        rec(n.ret, b);
      } else rec(n.sat, b);
      break;
    }
  }
  return out;
}
function testNames(t: Test, bound: ReadonlySet<string>, out: Set<string>) {
  if (t.k === "not") t.tests.forEach((x) => testNames(x, bound, out));
  else freeNames(t.k === "range" ? t.r : t.v, bound, out);
}
export function unaryTestNames(u: UnaryTests): Set<string> {
  const out = new Set<string>();
  if (!u.any) u.tests.forEach((t) => testNames(t, new Set(), out));
  return out;
}

/* ── Evaluation ── */

export interface FeelEnv {
  /** Looks a name up (variables, decisions); undefined when unknown. */
  lookup: (name: string) => FeelValue | undefined;
  /** BCP 47 locale for upper case() / lower case() ("tr-TR": i → İ). */
  locale?: string;
  /** Today's date for today(); the host injects its clock so tests and replays are deterministic. */
  today?: () => FeelDate;
  /** Collects runtime problems (FEEL returns null for them); the engine shows them in explain(). */
  warn?: (message: string) => void;
}

const MAX_STEPS = 50_000;
const MAX_LIST = 10_000;

class Evaluator {
  steps = 0;
  env: FeelEnv;
  frames: Map<string, FeelValue>[] = [];
  input: FeelValue | undefined;
  constructor(env: FeelEnv) {
    this.env = env;
  }
  warn(m: string) {
    this.env.warn?.(m);
    return null;
  }
  lookup(name: string, at: number): FeelValue {
    for (let i = this.frames.length - 1; i >= 0; i--) if (this.frames[i].has(name)) return this.frames[i].get(name)!;
    const v = this.env.lookup(name);
    if (v === undefined) return this.warn(`Unknown name "${name}" (at ${at + 1})`);
    return v;
  }
  withFrame<T>(frame: Map<string, FeelValue>, f: () => T): T {
    this.frames.push(frame);
    try {
      return f();
    } finally {
      this.frames.pop();
    }
  }
  tick() {
    if (++this.steps > MAX_STEPS) throw new Error("Expression took too many steps");
  }

  eval(n: Node): FeelValue {
    this.tick();
    switch (n.k) {
      case "lit":
        return n.v;
      case "name":
        return this.lookup(n.name, n.at);
      case "input":
        return this.input === undefined ? this.warn("? is only defined in a unary test") : this.input;
      case "path": {
        const of = this.eval(n.of);
        return getPath(of, n.key);
      }
      case "filter":
        return this.filter(this.eval(n.of), n.by);
      case "call":
        return this.call(n.fn, n.args.map((a) => this.eval(a)));
      case "un": {
        const a = this.eval(n.a);
        if (typeof a === "number") return -a;
        if (a instanceof FeelDuration) return new FeelDuration(-a.days);
        return null;
      }
      case "bin":
        return this.binary(n.op, n.a, n.b);
      case "between": {
        const v = this.eval(n.v);
        return and(compare(">=", v, this.eval(n.lo)), compare("<=", v, this.eval(n.hi)));
      }
      case "in":
        return this.runTests(n.tests, this.eval(n.v));
      case "if":
        return this.eval(n.c) === true ? this.eval(n.t) : this.eval(n.e);
      case "list":
        return n.items.map((x) => this.eval(x));
      case "ctx": {
        const out: Record<string, FeelValue> = {};
        const frame = new Map<string, FeelValue>();
        return this.withFrame(frame, () => {
          for (const [k, e] of n.entries) {
            const v = this.eval(e);
            out[k] = v;
            frame.set(k, v);
          }
          return out;
        });
      }
      case "range":
        return { kind: "range", start: this.eval(n.lo), end: this.eval(n.hi), startIncluded: n.loIn, endIncluded: n.hiIn };
      case "for": {
        const out: FeelValue[] = [];
        this.iterate(n.vars, 0, new Map(), (frame) => {
          frame.set("partial", [...out]);
          out.push(this.withFrame(frame, () => this.eval(n.ret)));
        });
        return out;
      }
      case "quant": {
        let result: FeelValue = n.every;
        let stop = false;
        this.iterate(n.vars, 0, new Map(), (frame) => {
          if (stop) return;
          const v = this.withFrame(frame, () => this.eval(n.sat));
          if (n.every && v !== true) {
            result = false;
            stop = true;
          } else if (!n.every && v === true) {
            result = true;
            stop = true;
          }
        });
        return result;
      }
    }
  }

  iterate(vars: [string, Node][], i: number, frame: Map<string, FeelValue>, each: (f: Map<string, FeelValue>) => void) {
    if (i === vars.length) return each(new Map(frame));
    const [name, srcNode] = vars[i];
    const src = this.withFrame(frame, () => this.eval(srcNode));
    const items = iterable(src);
    if (!items) return this.warn(`"${name}" iterates over something that is not a list or a number range`);
    for (const item of items) {
      this.tick();
      frame.set(name, item);
      this.iterate(vars, i + 1, frame, each);
    }
    frame.delete(name);
  }

  filter(of: FeelValue, by: Node): FeelValue {
    const list = Array.isArray(of) ? of : of === null ? null : [of];
    if (!list) return null;
    // A number picks an item (1-based; negative counts from the end). Anything else is a condition per item.
    const constant = freeNames(by).size === 0 && by.k === "lit" ? by.v : undefined;
    if (typeof constant === "number") return pick(list, constant);
    const out: FeelValue[] = [];
    for (const item of list) {
      this.tick();
      const frame = new Map<string, FeelValue>([["item", item]]);
      if (isContext(item)) for (const [k, v] of Object.entries(item)) frame.set(k, v);
      const v = this.withFrame(frame, () => this.eval(by));
      if (typeof v === "number" && list.length) return pick(list, v);
      if (v === true) out.push(item);
    }
    return out;
  }

  binary(op: string, an: Node, bn: Node): FeelValue {
    if (op === "and") {
      const a = this.eval(an);
      if (a === false) return false;
      return and(a, this.eval(bn));
    }
    if (op === "or") {
      const a = this.eval(an);
      if (a === true) return true;
      return or(a, this.eval(bn));
    }
    const a = this.eval(an);
    const b = this.eval(bn);
    if (["=", "!=", "<", "<=", ">", ">="].includes(op)) return compare(op, a, b);
    return arithmetic(op, a, b);
  }

  /** Unary tests against a value; true when any test is true (DMN: the entry is a disjunction). */
  runTests(tests: Test[], input: FeelValue): FeelValue {
    let sawNull = false;
    for (const t of tests) {
      const r = this.test(t, input);
      if (r === true) return true;
      if (r === null) sawNull = true;
    }
    return sawNull ? null : false;
  }
  test(t: Test, input: FeelValue): FeelValue {
    switch (t.k) {
      case "not": {
        const r = this.runTests(t.tests, input);
        return r === null ? null : !r;
      }
      case "cmp":
        return compare(t.op, input, this.eval(t.v));
      case "range": {
        const r = this.eval(t.r);
        return isRange(r) ? inRange(input, r) : null;
      }
      case "bool": {
        const prev = this.input;
        this.input = input;
        try {
          const v = this.eval(t.v);
          return typeof v === "boolean" ? v : null;
        } finally {
          this.input = prev;
        }
      }
      case "expr": {
        const v = this.eval(t.v);
        if (isRange(v)) return inRange(input, v);
        if (Array.isArray(v) && !Array.isArray(input)) return v.some((x) => equal(x, input) === true);
        return equal(input, v);
      }
    }
  }

  call(fn: string, a: FeelValue[]): FeelValue {
    const f = BUILTINS[fn];
    try {
      return f(a, this);
    } catch (e) {
      return this.warn(`${fn}(): ${(e as Error).message}`);
    }
  }
}

function pick(list: FeelValue[], n: number): FeelValue {
  const i = n > 0 ? n - 1 : list.length + n;
  return Number.isInteger(n) && i >= 0 && i < list.length ? list[i] : null;
}
function getPath(of: FeelValue, key: string): FeelValue {
  if (isContext(of)) return key in of ? of[key] : null;
  if (Array.isArray(of)) return of.map((x) => getPath(x, key));
  if (of instanceof FeelDate) {
    const [y, m, d] = of.iso.split("-").map(Number);
    return key === "year" ? y : key === "month" ? m : key === "day" ? d : null;
  }
  if (of instanceof FeelDuration) return key === "days" ? of.days : null;
  if (isRange(of)) return key === "start" ? of.start : key === "end" ? of.end : key === "start included" ? of.startIncluded : key === "end included" ? of.endIncluded : null;
  return null;
}
function iterable(v: FeelValue): FeelValue[] | null {
  if (Array.isArray(v)) return v.length > MAX_LIST ? null : v;
  if (isRange(v) && typeof v.start === "number" && typeof v.end === "number" && Number.isInteger(v.start) && Number.isInteger(v.end)) {
    const step = v.start <= v.end ? 1 : -1;
    if (Math.abs(v.end - v.start) > MAX_LIST) return null;
    const out: number[] = [];
    for (let i = v.start; step > 0 ? i <= v.end : i >= v.end; i += step) out.push(i);
    return out;
  }
  return null;
}

/* FEEL operators */

export function and(a: FeelValue, b: FeelValue): FeelValue {
  if (a === false || b === false) return false;
  if (a === true && b === true) return true;
  return null;
}
export function or(a: FeelValue, b: FeelValue): FeelValue {
  if (a === true || b === true) return true;
  if (a === false && b === false) return false;
  return null;
}
type Kind = "null" | "boolean" | "number" | "string" | "date" | "duration" | "list" | "range" | "context";
export function kindOf(v: FeelValue): Kind {
  if (v === null) return "null";
  if (typeof v === "boolean" || typeof v === "number" || typeof v === "string") return typeof v as Kind;
  if (v instanceof FeelDate) return "date";
  if (v instanceof FeelDuration) return "duration";
  if (Array.isArray(v)) return "list";
  if (isRange(v)) return "range";
  return "context";
}
/** FEEL equality: null = null is true, null = x false; different kinds give null; lists and contexts compare deeply. */
export function equal(a: FeelValue, b: FeelValue): FeelValue {
  if (a === null || b === null) return a === b;
  const ka = kindOf(a);
  if (ka !== kindOf(b)) return null;
  switch (ka) {
    case "date":
      return (a as FeelDate).days === (b as FeelDate).days;
    case "duration":
      return (a as FeelDuration).days === (b as FeelDuration).days;
    case "list": {
      const x = a as FeelValue[];
      const y = b as FeelValue[];
      return x.length === y.length && x.every((v, i) => equal(v, y[i]) === true);
    }
    case "context": {
      const x = a as Record<string, FeelValue>;
      const y = b as Record<string, FeelValue>;
      const keys = Object.keys(x);
      return keys.length === Object.keys(y).length && keys.every((k) => k in y && equal(x[k], y[k]) === true);
    }
    case "range": {
      const x = a as FeelRange;
      const y = b as FeelRange;
      return equal(x.start, y.start) === true && equal(x.end, y.end) === true && x.startIncluded === y.startIncluded && x.endIncluded === y.endIncluded;
    }
    default:
      return a === b;
  }
}
function order(a: FeelValue, b: FeelValue): number | null {
  const ka = kindOf(a);
  if (ka !== kindOf(b)) return null;
  if (ka === "number") return (a as number) - (b as number);
  if (ka === "string") return (a as string) < (b as string) ? -1 : (a as string) > (b as string) ? 1 : 0;
  if (ka === "date") return (a as FeelDate).days - (b as FeelDate).days;
  if (ka === "duration") return (a as FeelDuration).days - (b as FeelDuration).days;
  return null;
}
export function compare(op: string, a: FeelValue, b: FeelValue): FeelValue {
  if (op === "=") return equal(a, b);
  if (op === "!=") {
    const e = equal(a, b);
    return e === null ? null : !e;
  }
  if (a === null || b === null) return null;
  const o = order(a, b);
  if (o === null) return null;
  return op === "<" ? o < 0 : op === "<=" ? o <= 0 : op === ">" ? o > 0 : o >= 0;
}
function inRange(v: FeelValue, r: FeelRange): FeelValue {
  const lo = r.start === null ? true : compare(r.startIncluded ? ">=" : ">", v, r.start);
  const hi = r.end === null ? true : compare(r.endIncluded ? "<=" : "<", v, r.end);
  return and(lo, hi);
}
function arithmetic(op: string, a: FeelValue, b: FeelValue): FeelValue {
  if (a === null || b === null) return null;
  if (typeof a === "number" && typeof b === "number") {
    if (op === "+") return a + b;
    if (op === "-") return a - b;
    if (op === "*") return a * b;
    if (op === "/") return b === 0 ? null : a / b;
    if (op === "**") {
      const r = a ** b;
      return Number.isFinite(r) ? r : null;
    }
  }
  if (typeof a === "string" && typeof b === "string" && op === "+") return a + b;
  if (a instanceof FeelDate && b instanceof FeelDuration) return op === "+" ? dateFromDays(a.days + b.days) : op === "-" ? dateFromDays(a.days - b.days) : null;
  if (a instanceof FeelDuration && b instanceof FeelDate && op === "+") return dateFromDays(a.days + b.days);
  if (a instanceof FeelDate && b instanceof FeelDate && op === "-") return new FeelDuration(a.days - b.days);
  if (a instanceof FeelDuration && b instanceof FeelDuration) return op === "+" ? new FeelDuration(a.days + b.days) : op === "-" ? new FeelDuration(a.days - b.days) : null;
  if (a instanceof FeelDuration && typeof b === "number" && op === "*") return new FeelDuration(Math.round(a.days * b));
  return null;
}

/* Built-in functions (FEEL §10.3.4). Each returns null for wrong arguments, as FEEL does. */

type Builtin = (a: FeelValue[], ev: Evaluator) => FeelValue;
const str = (v: FeelValue): v is string => typeof v === "string";
const num = (v: FeelValue): v is number => typeof v === "number";
const list = (v: FeelValue): FeelValue[] | null => (Array.isArray(v) ? v : null);
/** Lists given either as one list argument or as several arguments (FEEL allows both for min, max, sum…). */
const items = (a: FeelValue[]): FeelValue[] | null => (a.length === 1 ? list(a[0]) : a);
const allNum = (xs: FeelValue[] | null): xs is number[] => !!xs && xs.every(num);
/** Regular expressions from agents: bounded size so a pattern cannot stall the UI. */
function safeRegex(pattern: FeelValue, flags: FeelValue, input: FeelValue): RegExp | null {
  if (!str(pattern) || pattern.length > 200 || (str(input) && input.length > 10_000)) return null;
  const f = str(flags) ? flags.replace(/[^imsx]/g, "").replace("x", "") : "";
  try {
    return new RegExp(pattern, `u${f}`);
  } catch {
    return null;
  }
}
const toStringValue = (v: FeelValue): string | null => {
  if (v === null) return null;
  if (str(v)) return v;
  if (num(v) || typeof v === "boolean") return String(v);
  if (v instanceof FeelDate || v instanceof FeelDuration) return v.toJSON();
  return JSON.stringify(fromFeel(v));
};

const BUILTINS: Record<string, Builtin> = {
  not: ([v]) => (typeof v === "boolean" ? !v : null),
  "string length": ([s]) => (str(s) ? [...s].length : null),
  substring: ([s, start, len]) => {
    if (!str(s) || !num(start)) return null;
    const chars = [...s];
    const from = start > 0 ? start - 1 : chars.length + start;
    return chars.slice(from, num(len) ? from + len : undefined).join("");
  },
  "substring before": ([s, m]) => (str(s) && str(m) ? (s.includes(m) ? s.slice(0, s.indexOf(m)) : "") : null),
  "substring after": ([s, m]) => (str(s) && str(m) ? (s.includes(m) ? s.slice(s.indexOf(m) + m.length) : "") : null),
  // Locale-aware so Turkish İ / ı fold correctly when the host is Turkish; FEEL leaves the locale to the implementation.
  "upper case": ([s], ev) => (str(s) ? s.toLocaleUpperCase(ev.env.locale) : null),
  "lower case": ([s], ev) => (str(s) ? s.toLocaleLowerCase(ev.env.locale) : null),
  contains: ([s, m]) => (str(s) && str(m) ? s.includes(m) : null),
  "starts with": ([s, m]) => (str(s) && str(m) ? s.startsWith(m) : null),
  "ends with": ([s, m]) => (str(s) && str(m) ? s.endsWith(m) : null),
  matches: ([s, p, f]) => {
    const re = safeRegex(p, f, s);
    return str(s) && re ? re.test(s) : null;
  },
  replace: ([s, p, r, f]) => {
    const re = safeRegex(p, str(f) ? `${f}g` : "g", s);
    return str(s) && str(r) && re ? s.replace(new RegExp(re.source, `${re.flags}g`), r) : null;
  },
  split: ([s, p]) => {
    const re = safeRegex(p, null, s);
    return str(s) && re ? s.split(re) : null;
  },
  "string join": ([l, d]) => {
    const xs = list(l);
    return xs && xs.every((x) => x === null || str(x)) ? (xs.filter(str) as string[]).join(str(d) ? d : "") : null;
  },
  string: ([v]) => toStringValue(v),
  number: ([s]) => {
    if (num(s)) return s;
    if (!str(s) || !/^\s*-?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?\s*$/.test(s)) return null;
    return Number(s);
  },
  "list contains": ([l, v]) => {
    const xs = list(l);
    return xs ? xs.some((x) => equal(x, v) === true) : null;
  },
  count: ([l]) => list(l)?.length ?? null,
  min: (a) => {
    const xs = items(a);
    if (!xs?.length) return null;
    return xs.reduce((m, x) => (m === null ? null : (order(x, m) ?? NaN) < 0 ? x : m), xs[0] as FeelValue);
  },
  max: (a) => {
    const xs = items(a);
    if (!xs?.length) return null;
    return xs.reduce((m, x) => (m === null ? null : (order(x, m) ?? NaN) > 0 ? x : m), xs[0] as FeelValue);
  },
  sum: (a) => {
    const xs = items(a);
    return allNum(xs) ? xs.reduce((s, x) => s + x, 0) : null;
  },
  mean: (a) => {
    const xs = items(a);
    return allNum(xs) && xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null;
  },
  product: (a) => {
    const xs = items(a);
    return allNum(xs) && xs.length ? xs.reduce((s, x) => s * x, 1) : null;
  },
  all: (a) => {
    const xs = items(a);
    if (!xs) return null;
    return xs.reduce<FeelValue>((r, x) => and(r, typeof x === "boolean" ? x : null), true);
  },
  any: (a) => {
    const xs = items(a);
    if (!xs) return null;
    return xs.reduce<FeelValue>((r, x) => or(r, typeof x === "boolean" ? x : null), false);
  },
  sublist: ([l, start, len]) => {
    const xs = list(l);
    if (!xs || !num(start)) return null;
    const from = start > 0 ? start - 1 : xs.length + start;
    return xs.slice(from, num(len) ? from + len : undefined);
  },
  append: ([l, ...more]) => (list(l) ? [...list(l)!, ...more] : null),
  concatenate: (a) => (a.every(Array.isArray) ? (a as FeelValue[][]).flat() : null),
  "index of": ([l, v]) => {
    const xs = list(l);
    return xs ? xs.flatMap((x, i) => (equal(x, v) === true ? [i + 1] : [])) : null;
  },
  "distinct values": ([l]) => {
    const xs = list(l);
    if (!xs) return null;
    const out: FeelValue[] = [];
    for (const x of xs) if (!out.some((y) => equal(x, y) === true)) out.push(x);
    return out;
  },
  flatten: ([l]) => {
    const flat = (x: FeelValue): FeelValue[] => (Array.isArray(x) ? x.flatMap(flat) : [x]);
    return list(l) ? flat(l) : null;
  },
  reverse: ([l]) => (list(l) ? [...list(l)!].reverse() : null),
  union: (a) => {
    if (!a.every(Array.isArray)) return null;
    const out: FeelValue[] = [];
    for (const x of (a as FeelValue[][]).flat()) if (!out.some((y) => equal(x, y) === true)) out.push(x);
    return out;
  },
  abs: ([n]) => (num(n) ? Math.abs(n) : n instanceof FeelDuration ? new FeelDuration(Math.abs(n.days)) : null),
  floor: ([n]) => (num(n) ? Math.floor(n) : null),
  ceiling: ([n]) => (num(n) ? Math.ceil(n) : null),
  // FEEL decimal(): half-even rounding to a scale.
  decimal: ([n, scale]) => {
    if (!num(n) || !num(scale)) return null;
    const f = 10 ** scale;
    const x = n * f;
    const r = Math.round(x);
    const half = Math.abs(x % 1) === 0.5;
    return (half && r % 2 !== 0 ? r - Math.sign(x) : r) / f;
  },
  round: ([n, scale]) => (num(n) ? Math.round(n * 10 ** (num(scale) ? scale : 0)) / 10 ** (num(scale) ? scale : 0) : null),
  modulo: ([a, b]) => (num(a) && num(b) && b !== 0 ? a - b * Math.floor(a / b) : null),
  odd: ([n]) => (num(n) && Number.isInteger(n) ? Math.abs(n % 2) === 1 : null),
  even: ([n]) => (num(n) && Number.isInteger(n) ? n % 2 === 0 : null),
  sqrt: ([n]) => (num(n) && n >= 0 ? Math.sqrt(n) : null),
  date: ([a, m, d]) => {
    if (num(a) && num(m) && num(d)) return makeDate(a, m, d);
    if (a instanceof FeelDate) return a;
    return str(a) ? parseDate(a) : null;
  },
  today: (_a, ev) => ev.env.today?.() ?? ev.warn("today() needs the host's clock"),
  duration: ([s]) => (str(s) ? parseDuration(s) : null),
  "day of week": ([d]) => {
    if (!(d instanceof FeelDate)) return null;
    return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date(d.days * 86400000).getUTCDay()];
  },
  "get value": ([c, k]) => (isContext(c) && str(k) ? (k in c ? c[k] : null) : null),
  "is defined": ([v]) => v !== null,
  "is null": ([v]) => v === null,
};

/* ── Public evaluation ── */

/** Evaluates a parsed expression. Never throws for FEEL errors (they give null and a warning); throws only when the step budget runs out. */
export function evaluateNode(n: Node, env: FeelEnv): FeelValue {
  return new Evaluator(env).eval(n);
}

/** Parses and evaluates an expression. */
export function evaluate(src: string, env: FeelEnv): FeelValue {
  return evaluateNode(parseExpression(src), env);
}

/** Whether `input` passes the unary tests (DMN input entry). null when the answer is unknown (FEEL null). */
export function testInput(tests: UnaryTests, input: FeelValue, env: FeelEnv): FeelValue {
  if (tests.any) return true;
  return new Evaluator(env).runTests(tests.tests, input);
}
