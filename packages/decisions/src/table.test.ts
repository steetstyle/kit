import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluateTable } from "./table.ts";
import { fromFeel, type FeelValue } from "./feel.ts";
import type { DecisionTable, HitPolicy } from "./types.ts";

const run = (t: DecisionTable, vars: Record<string, unknown>) => {
  const r = evaluateTable(t, { lookup: (n) => vars[n] as FeelValue | undefined });
  return { value: fromFeel(r.value), trace: r.trace };
};
// Shipping by order total and membership; rules overlap on purpose so every hit policy has something to decide.
const shipping = (hitPolicy: HitPolicy, extra: Partial<DecisionTable> = {}): DecisionTable => ({
  hitPolicy,
  inputs: [{ expression: "toplam" }, { expression: "uyelik" }],
  outputs: [{ name: "kargo", values: ["ücretsiz", "indirimli", "standart"] }],
  rules: [
    { when: [">= 500", "-"], then: ['"ücretsiz"'], annotation: "500 ₺ üstü" },
    { when: ["-", '"altın"'], then: ['"ücretsiz"'] },
    { when: ["[200..500)", "-"], then: ['"indirimli"'] },
    { when: ["-", "-"], then: ['"standart"'] },
  ],
  ...extra,
});

test("UNIQUE returns the single match and reports overlaps as an error", () => {
  const t: DecisionTable = { inputs: [{ expression: "x" }], outputs: [{ name: "o" }], rules: [{ when: ["< 0"], then: ['"neg"'] }, { when: [">= 0"], then: ['"pos"'] }] };
  assert.equal(run(t, { x: 4 }).value, "pos");
  const overlap = run(shipping("UNIQUE"), { toplam: 600, uyelik: "altın" });
  assert.equal(overlap.value, null);
  assert.match(overlap.trace.error!, /rules 1, 2, 4 all match/);
});

test("ANY accepts agreeing matches and rejects disagreeing ones", () => {
  const t = shipping("ANY", { rules: shipping("ANY").rules.slice(0, 2) });
  assert.equal(run(t, { toplam: 600, uyelik: "altın" }).value, "ücretsiz");
  const r = run(shipping("ANY"), { toplam: 600, uyelik: "altın" });
  assert.equal(r.value, null);
  assert.match(r.trace.error!, /different outputs/);
});

test("FIRST, PRIORITY, RULE ORDER, OUTPUT ORDER", () => {
  const v = { toplam: 300, uyelik: "gümüş" };
  assert.equal(run(shipping("FIRST"), v).value, "indirimli");
  assert.equal(run(shipping("PRIORITY"), { toplam: 300, uyelik: "altın" }).value, "ücretsiz");
  assert.deepEqual(run(shipping("RULE ORDER"), v).value, ["indirimli", "standart"]);
  const reversed = shipping("OUTPUT ORDER", { rules: [...shipping("FIRST").rules].reverse() });
  assert.deepEqual(run(reversed, { toplam: 600, uyelik: "altın" }).value, ["ücretsiz", "ücretsiz", "standart"]);
});

test("COLLECT with and without aggregation", () => {
  const points: DecisionTable = {
    hitPolicy: "COLLECT",
    inputs: [{ expression: "sepet" }],
    outputs: [{ name: "puan" }],
    rules: [
      { when: ['list contains(?, "kahve")'], then: ["10"] },
      { when: ["count(?) > 2"], then: ["5"] },
      { when: ["-"], then: ["1"] },
    ],
  };
  const sepet = ["kahve", "çay", "süt"];
  assert.deepEqual(run(points, { sepet }).value, [10, 5, 1]);
  assert.equal(run({ ...points, aggregation: "SUM" }, { sepet }).value, 16);
  assert.equal(run({ ...points, aggregation: "MIN" }, { sepet }).value, 1);
  assert.equal(run({ ...points, aggregation: "MAX" }, { sepet }).value, 10);
  assert.equal(run({ ...points, aggregation: "COUNT" }, { sepet }).value, 3);
  const none = { ...points, rules: points.rules.slice(0, 1) };
  assert.equal(run({ ...none, aggregation: "COUNT" }, { sepet: [] }).value, 0);
  assert.equal(run({ ...none, aggregation: "SUM" }, { sepet: [] }).value, null);
  assert.deepEqual(run(none, { sepet: [] }).value, []);
});

test("no match uses the outputs' defaults; several outputs make a context", () => {
  const t: DecisionTable = {
    hitPolicy: "FIRST",
    inputs: [{ expression: "puan" }],
    outputs: [{ name: "seviye", default: '"yeni"' }, { name: "indirim", default: "0" }],
    rules: [{ when: [">= 100"], then: ['"altın"', "toplam * 0.1"] }],
  };
  assert.deepEqual(run(t, { puan: 150, toplam: 200 }).value, { seviye: "altın", indirim: 20 });
  const r = run(t, { puan: 10, toplam: 200 });
  assert.deepEqual(r.value, { seviye: "yeni", indirim: 0 });
  assert.equal(r.trace.usedDefault, true);
});

test("the trace shows each cell, which rules matched and why", () => {
  const r = run(shipping("FIRST"), { toplam: 300, uyelik: null });
  assert.deepEqual(r.trace.inputs.map((i) => fromFeel(i.value)), [300, null]);
  assert.deepEqual(r.trace.rules[0].entries, [false, null]);
  assert.deepEqual(r.trace.rules[1].entries, [true, false]);
  assert.equal(r.trace.rules[2].matched, true);
  assert.deepEqual(r.trace.hits, [2]);
  assert.equal(r.trace.rules[0].annotation, "500 ₺ üstü");
});
