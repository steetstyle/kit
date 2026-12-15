import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, parseExpression, parseUnaryTests, testInput, freeNames, fromFeel, parseDate, FeelSyntaxError, type FeelValue } from "./feel.ts";

const vars: Record<string, unknown> = {
  total: 120,
  name: "İstanbul",
  missing: null,
  items: [{ ad: "Çay", fiyat: 5 }, { ad: "Şeker", fiyat: 15 }],
  tier: "gold",
};
const warnings: string[] = [];
const env = { locale: "tr-TR", lookup: (n: string) => vars[n] as FeelValue | undefined, today: () => parseDate("2026-12-15")!, warn: (w: string) => void warnings.push(w) };
const ev = (s: string) => fromFeel(evaluate(s, env));
const t = (tests: string, input: unknown) => testInput(parseUnaryTests(tests), input as FeelValue, env);

test("arithmetic, strings and precedence", () => {
  assert.equal(ev("1 + 2 * 3"), 7);
  assert.equal(ev("2 ** 3 ** 2"), 512);
  assert.equal(ev("-total + 20"), -100);
  assert.equal(ev('"a" + "b"'), "ab");
  assert.equal(ev("10 / 0"), null);
  assert.equal(ev('1 + "a"'), null);
  assert.equal(ev("total * 1.5"), 180);
});

test("three-valued logic and null comparisons (DMN 10.3.2.5)", () => {
  assert.equal(ev("true and null"), null);
  assert.equal(ev("false and null"), false);
  assert.equal(ev("true or null"), true);
  assert.equal(ev("false or null"), null);
  assert.equal(ev("missing = null"), true);
  assert.equal(ev("total = null"), false);
  assert.equal(ev("missing > 3"), null);
  assert.equal(ev('1 = "1"'), null);
  assert.equal(ev("if missing then 1 else 2"), 2);
});

test("lists, filters, paths, quantifiers and for", () => {
  assert.deepEqual(ev("items[fiyat > 10].ad"), ["Şeker"]);
  assert.deepEqual(ev("items.fiyat"), [5, 15]);
  assert.equal(ev("items[1].ad"), "Çay");
  assert.equal(ev("items[-1].ad"), "Şeker");
  assert.equal(ev("items[item.fiyat < 10][1].ad"), "Çay");
  assert.equal(ev("some i in items satisfies i.fiyat > 10"), true);
  assert.equal(ev("every i in items satisfies i.fiyat > 10"), false);
  assert.deepEqual(ev("for x in 1..3 return x * 2"), [2, 4, 6]);
  assert.deepEqual(ev("for x in [1, 2], y in [10, 20] return x + y"), [11, 21, 12, 22]);
  assert.equal(ev("{a: 1, b: a + 1}.b"), 2);
});

test("in, between and ranges", () => {
  assert.equal(ev("total in [100..200]"), true);
  assert.equal(ev("total in (120..200]"), false);
  assert.equal(ev("total in ]100..120["), false);
  assert.equal(ev("total in (<50, >100)"), true);
  assert.equal(ev('tier in ("gold", "silver")'), true);
  assert.equal(ev("total between 100 and 120"), true);
});

test("built-in functions with Turkish text", () => {
  assert.equal(ev('upper case("istanbul ılık")'), "İSTANBUL ILIK");
  assert.equal(ev('lower case("İZMİR")'), "izmir");
  assert.equal(ev("string length(name)"), 8);
  assert.equal(ev('substring("Çiğdem", 2, 3)'), "iğd");
  assert.equal(ev('contains(name, "tan")'), true);
  assert.equal(ev("sum(items.fiyat)"), 20);
  assert.equal(ev("count(items)"), 2);
  assert.equal(ev("max(3, 9, 4)"), 9);
  assert.equal(ev("mean([2, 4])"), 3);
  assert.equal(ev("decimal(2.5, 0)"), 2);
  assert.equal(ev("decimal(1.235, 2)"), 1.24);
  assert.equal(ev("round(1.25, 1)"), 1.3);
  assert.equal(ev("modulo(-5, 3)"), 1);
  assert.deepEqual(ev("distinct values([1, 2, 1])"), [1, 2]);
  assert.equal(ev('number("12.5")'), 12.5);
  assert.equal(ev('matches("A-12", "^[A-Z]-\\\\d+$")'), true);
  assert.equal(ev("is defined(missing)"), false);
});

test("dates and durations use the injected clock", () => {
  assert.equal(ev('date("2026-12-15") + duration("P3D")'), "2026-12-18");
  assert.equal(ev('today() - date("2026-12-01")'), "P14D");
  assert.equal(ev('today() > date("2026-01-01")'), true);
  assert.equal(ev('date("2026-02-30")'), null);
  assert.equal(ev('day of week(date("2026-12-15"))'), "Tuesday");
  assert.equal(ev('date("2026-12-15").month'), 12);
});

test("unary tests as in decision table cells", () => {
  assert.equal(t("-", 5), true);
  assert.equal(t("", 5), true);
  assert.equal(t("< 10", 5), true);
  assert.equal(t("[1..5]", 6), false);
  assert.equal(t("]1..5[", 1), false);
  assert.equal(t('"gold", "silver"', "silver"), true);
  assert.equal(t('not("gold")', "gold"), false);
  assert.equal(t(">= total", 130), true);
  assert.equal(t("? > 3 and ? < 9", 4), true);
  assert.equal(t("< 10", null), null);
  assert.equal(t("null", null), true);
  assert.equal(t("[1, 2, 3]", 2), true);
});

test("unknown names give null and a warning; syntax errors carry a position", () => {
  warnings.length = 0;
  assert.equal(ev("nope + 1"), null);
  assert.match(warnings[0], /Unknown name "nope"/);
  assert.throws(() => parseExpression("1 +"), FeelSyntaxError);
  assert.throws(() => parseExpression("foo(1)"), /Unknown function "foo"/);
  assert.throws(() => parseExpression('"open'), /Unclosed string/);
  assert.throws(() => parseExpression("x".repeat(5000)), /longer than/);
});

test("runaway expressions stop at the step budget", () => {
  assert.throws(() => evaluate("for a in 1..1000, b in 1..1000 return a", env), /too many steps/);
});

test("free names skip built-ins and names the expression binds", () => {
  const names = (s: string) => [...freeNames(parseExpression(s))].sort();
  assert.deepEqual(names("string length(name) + total"), ["name", "total"]);
  assert.deepEqual(names("for x in items return x.fiyat * rate"), ["items", "rate"]);
  assert.deepEqual(names("{a: total, b: a + 1}.b"), ["total"]);
  assert.deepEqual(names("items[item.fiyat > limit]"), ["items", "limit"]);
});
