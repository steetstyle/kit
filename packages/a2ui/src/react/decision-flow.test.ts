import assert from "node:assert/strict";
import { test } from "node:test";
import { createAppFunctions } from "../core/app-functions.ts";
import { componentState, surfaceLinks } from "../core/decision-links.ts";
import { KIT_CATALOG_ID } from "../core/kit-catalog.ts";
import { MessageProcessor } from "../core/processor.ts";
import type { Component } from "../core/types.ts";
import { buildFlow, counterfactualWords, counterfactuals, flowWords, neighbours, onlyPath, pathThrough, seek, suggestionsFor, summaryOf, testWords, thresholdsIn, whatIf, withValues, type WhatIfEvaluate } from "./decision-flow.ts";

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

const graph = {
  inputs: {
    tutar: { type: "number", source: "/sepet/tutar", description: "Sepet tutarı (₺)" },
    kupon: { type: "string", default: "", description: "Uygulanan kupon" },
    kurumsal: { type: "boolean", source: "/kurumsal", default: false },
  },
  decisions: {
    indirim: {
      description: "Kupon indirimi (₺)",
      table: {
        hitPolicy: "FIRST",
        inputs: [
          { expression: "kupon", label: "Kupon" },
          { expression: "tutar", label: "Tutar" },
        ],
        outputs: [{ name: "indirim" }],
        rules: [
          { when: ['"YUZDE10"', ">= 100"], then: ["tutar * 0.1"], annotation: "100 ₺ üstüne %10" },
          { when: ["-", "-"], then: ["0"] },
        ],
      },
    },
    odenecek: { description: "Ödenecek (₺)", expression: "tutar - indirim" },
    kargo: {
      description: "Kargo (₺)",
      table: {
        hitPolicy: "FIRST",
        inputs: [{ expression: "odenecek", label: "Ödenecek" }],
        outputs: [{ name: "kargo" }],
        rules: [
          { when: [">= 750"], then: ["0"], annotation: "750 ₺ üstü ücretsiz" },
          { when: ["-"], then: ["59.9"] },
        ],
      },
    },
    vergiGerekli: { expression: "kurumsal = true" },
  },
  rules: {
    kuponUygula: { description: "Kullanıcı kupon girince", on: "kuponUygula", do: [{ set: "kupon", to: "upper case(event.data.kod)" }, { call: "showToast", args: { title: '"Kupon uygulandı"' } }] },
  },
};

function setup() {
  const p = new MessageProcessor({ locale: "tr-TR", appFunctions: createAppFunctions({ showToast: () => {} }), now: () => new Date("2026-12-15T09:00:00Z") });
  const components: Component[] = [
    { id: "root", component: "Column", children: ["rules", "amount", "code", "apply", "company", "total", "tax"] },
    { id: "rules", component: "Decisions", graph },
    { id: "amount", component: "Slider", label: "Sepet tutarı (₺)", min: 0, max: 1000, value: { "@path": "/sepet/tutar" } },
    { id: "code", component: "TextField", label: "Kupon kodu", value: { "@path": "/kuponGirisi" } },
    { id: "apply", component: "Button", child: "apply_t", action: { functionCall: { "@call": "emit", args: { event: "kuponUygula", data: { kod: { "@path": "/kuponGirisi" } } } } } },
    { id: "apply_t", component: "Text", text: "Uygula" },
    { id: "company", component: "Switch", label: "Kurumsal fatura", value: { "@path": "/kurumsal" } },
    { id: "total", component: "Text", text: { "@call": "decide", args: { name: "odenecek" } } },
    { id: "tax", component: "Show", when: { "@call": "decide", args: { name: "vergiGerekli" } }, child: "tax_t" },
    { id: "tax_t", component: "Text", text: "Vergi numarası" },
  ];
  p.process({ version: "1.0", createSurface: { surfaceId: "s", catalogId: KIT_CATALOG_ID, components, dataModel: { sepet: { tutar: 420 }, kuponGirisi: "" } } });
  const flow = () => {
    const e = p.decisions("s")!;
    const s = p.getSurface("s")!;
    const links = surfaceLinks(s);
    const ctx = p.context(s);
    return buildFlow({ view: e.view(), journal: e.journal(), modules: e.graph(), links, states: new Map(links.map((l) => [l.id, componentState(l, s, ctx)])), explain: (n) => e.explain(n).table, locale: "tr-TR" });
  };
  const evaluate: WhatIfEvaluate = (names, inputs) => p.decisions("s")!.evaluate(names, { inputs });
  return { p, flow, evaluate };
}

test("expressions read with today's values, quoted text and booleans left as written", () => {
  assert.equal(withValues("tutar - indirim", { tutar: 420, indirim: 42 }, "tr-TR"), "420 - 42");
  assert.equal(withValues('if kargo = 0 then "kargo bedava" else "ücretli"', { kargo: 59.9 }, "tr-TR"), 'if 59,9 = 0 then "kargo bedava" else "ücretli"');
  assert.equal(withValues("kurumsal = true", { kurumsal: false }, "tr-TR"), "false = true");
});

test("every node has a readable title and says why it has its value", () => {
  const { flow } = setup();
  const f = flow();
  const node = (id: string) => f.nodes.get(id)!;
  // Titles come from descriptions; nodes without one keep their name.
  assert.equal(node("indirim").title, "Kupon indirimi (₺)");
  assert.equal(node("vergiGerekli").title, "vergiGerekli");
  // A component with no label of its own is named after what it shows.
  assert.equal(node("c:total").title, "Ödenecek (₺)");
  // Reasons: the component that writes an input, the table row that matched, the sum with today's numbers.
  assert.equal(node("tutar").reason, "“Sepet tutarı (₺)” alanından");
  assert.equal(node("kupon").reason, "Kural: Kullanıcı kupon girince");
  assert.equal(node("indirim").reason, "Kupon boş, Tutar 420 → 2. satır: diğer durumlar");
  assert.equal(node("odenecek").reason, "tutar - indirim → 420 - 0 = 420");
  assert.equal(node("vergiGerekli").reason, "kurumsal = true → false = true → hayır");
  // A screen element shown by a decision says so in words.
  assert.equal(node("c:tax").reason, "vergiGerekli: hayır → gizli");
});

test("the summary lists inputs, then decisions, then what the screen shows", () => {
  const { flow } = setup();
  const rows = summaryOf(flow()).map((n) => n.row);
  assert.deepEqual([...new Set(rows)], ["inputs", "decisions", "screen"]);
});

test("picking a node lights where it comes from and what it affects, nothing else", () => {
  const { flow } = setup();
  const f = flow();
  const path = pathThrough(f, "indirim");
  for (const id of ["tutar", "kupon", "kuponUygula", "c:apply", "c:code", "c:amount", "odenecek", "c:total"]) assert.ok(path.nodes.has(id), id);
  // The company switch has nothing to do with the discount.
  for (const id of ["kurumsal", "vergiGerekli", "c:company", "c:tax"]) assert.ok(!path.nodes.has(id), id);
  // A guard (a rule reading a decision) does not drag the whole tree in.
  assert.ok(!pathThrough(f, "vergiGerekli").nodes.has("tutar"));
  const near = neighbours(f, "odenecek");
  assert.deepEqual(near.from.map((x) => x.node.id).sort(), ["indirim", "tutar"]);
  assert.deepEqual(near.to.map((x) => x.node.id).sort(), ["c:total", "kargo"]);
});

test("a step follows the button press down to the screen and the app", async () => {
  const { p, flow } = setup();
  p.write("s", { "@path": "/kuponGirisi" }, "yuzde10");
  p.decisions("s")!.send("kuponUygula", { kod: "yuzde10" }, { actor: "user", userActivation: true });
  await tick();
  await tick();
  const f = flow();
  const step = f.steps.at(-1)!;
  assert.equal(step.actor, "user");
  const chain = step.chain.map((c) => `${c.node}${c.note ? ` ${c.note}` : ""}`);
  // The field the event reads from, then the button that sent it.
  assert.deepEqual(chain.slice(0, 2).map((c) => c.split(" ")[0]), ["c:code", "c:apply"]);
  assert.ok(chain.includes("kupon boş → “YUZDE10”"), chain.join(" | "));
  assert.ok(chain.includes("indirim 0 → 42"), chain.join(" | "));
  assert.ok(chain.includes("odenecek 420 → 378"), chain.join(" | "));
  assert.ok(chain.some((c) => c.startsWith("fn:showToast")), chain.join(" | "));
  // The rows read top to bottom: what was touched comes before what the screen shows.
  assert.ok(chain.indexOf("odenecek 420 → 378") < chain.findIndex((c) => c.startsWith("c:total")));
  assert.equal(f.nodes.get("indirim")!.reason, "Kupon “YUZDE10”, Tutar 420 → 1. satır: 100 ₺ üstüne %10");
});

test("table tests read as words, and the rows that did not match say what they needed", () => {
  const w = flowWords("tr-TR");
  assert.equal(testWords('"ist", "izm"', w), "“ist” ya da “izm”");
  assert.equal(testWords(">= 750", w), "≥ 750");
  const { flow } = setup();
  // Row 1 needs the coupon YUZDE10; today it is empty. Only rows above the winner are listed.
  assert.deepEqual(flow().nodes.get("indirim")!.whyNot, [{ rule: "100 ₺ üstüne %10", because: "Kupon “YUZDE10” olmalı; şu an boş" }]);
});

test("what if: an input tried without touching the screen lists every decision and element it would change", () => {
  const { p, flow, evaluate } = setup();
  const f = flow();
  const w = flowWords("tr-TR");
  assert.deepEqual(suggestionsFor(f, "kupon").map((s) => s.value), ["YUZDE10"]);
  assert.deepEqual(suggestionsFor(f, "kurumsal").map((s) => s.value), [true]);
  const t = whatIf(f, evaluate, "kurumsal", true, w, "tr-TR");
  assert.deepEqual(
    t.changes.map((c) => `${c.node} ${c.note}`),
    ["vergiGerekli hayır → evet", "c:tax görünürdü"],
  );
  assert.ok(t.nodes.has("kurumsal") && t.nodes.has("c:tax"));
  // Nothing was written: the screen and the engine keep today's values.
  assert.equal(p.decisions("s")!.evaluate(["vergiGerekli"]).vergiGerekli, false);
  assert.equal(whatIf(f, evaluate, "kurumsal", false, w, "tr-TR").changes.length, 0);
});

test("the nearest change that would give a decision another value, one input at a time", () => {
  const { flow, evaluate } = setup();
  const f = flow();
  const c = counterfactuals(f, evaluate, "indirim");
  assert.deepEqual(c.map((x) => [x.input, x.value, x.to]), [["kupon", "YUZDE10", 42]]);
  assert.deepEqual(counterfactuals(f, evaluate, "vergiGerekli").map((x) => [x.input, x.value]), [["kurumsal", true]]);
});

test("path only keeps the rows and lines of one path", () => {
  const { flow } = setup();
  const f = flow();
  const keep = pathThrough(f, "vergiGerekli").nodes;
  const only = onlyPath(f, keep);
  const ids = only.rows.flatMap((r) => r.nodes.map((n) => n.id));
  assert.ok(ids.includes("vergiGerekli") && ids.includes("c:tax"));
  assert.ok(!ids.includes("indirim"));
  assert.ok(only.rows.every((r) => r.nodes.length));
  assert.ok(only.edges.every((e) => keep.has(e.from) && keep.has(e.to)));
});

test("numeric tests are read from table cells and ranges, not from text", () => {
  assert.deepEqual(thresholdsIn(">= 750"), [{ op: ">=", at: 750, test: "≥ 750" }]);
  assert.deepEqual(thresholdsIn("[100..200)").map((t) => `${t.op}${t.at}`), [">=100", "<200"]);
  assert.deepEqual(thresholdsIn('"ist", "izm"'), []);
  assert.deepEqual(thresholdsIn("-"), []);
});

test("goal seek finds the nearest value an input can take that crosses a threshold", () => {
  assert.equal(seek(420, (x) => x >= 750, { step: 1 }), 750);
  // 0,9 × x ≥ 750 needs 833,33…: a slider in steps of 50 reaches it at 850.
  assert.equal(seek(420, (x) => x * 0.9 >= 750, { min: 0, max: 1500, step: 50 }), 850);
  assert.equal(seek(10, (x) => x < 3), 2);
  assert.equal(seek(420, (x) => x > 5000, { min: 0, max: 1000, step: 1 }), undefined);
});

test("a basket amount is suggested through the subtotal it feeds, with the gap in words", () => {
  const { p, flow, evaluate } = setup();
  const f = flow();
  const w = flowWords("tr-TR");
  const tutar = f.nodes.get("tutar")!;
  assert.deepEqual([tutar.actionable, tutar.range], [true, { min: 0, max: 1000, step: 1 }]);
  assert.deepEqual(f.nodes.get("kargo")!.whyNot, [{ rule: "750 ₺ üstü ücretsiz", because: "Ödenecek ≥ 750 olmalı; şu an 420 (330 eksik)" }]);
  assert.deepEqual(suggestionsFor(f, "tutar", evaluate)[0], { value: 750, via: { node: "odenecek", test: "≥ 750" } });
  const [c] = counterfactuals(f, evaluate, "kargo");
  assert.deepEqual(c, { input: "tutar", value: 750, to: 0, via: [{ node: "odenecek", from: 420, to: 750 }], beyond: "up" });
  assert.deepEqual(counterfactualWords(f, c, w, "tr-TR"), { sentence: "Sepet tutarı (₺) 750 ya da üstü olsaydı → 0", via: "Ödenecek (₺) 420 → 750" });
  // With 10 % off the amount has to cover the discount too: the search follows the graph, not the table cell.
  p.decisions("s")!.send("kuponUygula", { kod: "yuzde10" }, { actor: "user", userActivation: true });
  const g = flow();
  const [d] = counterfactuals(g, evaluate, "kargo");
  assert.equal(d.value, 834);
  assert.equal(counterfactualWords(g, d, w, "tr-TR").via, "Kupon indirimi (₺) 42 → 83,4 · Ödenecek (₺) 378 → 750,6");
  // A sum moves with every step, so it gets the jump a threshold makes instead of a one-lira change.
  assert.ok(counterfactuals(g, evaluate, "odenecek").every((x) => x.input !== "tutar" || x.value === 834));
});
