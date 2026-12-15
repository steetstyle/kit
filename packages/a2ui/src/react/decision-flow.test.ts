import assert from "node:assert/strict";
import { test } from "node:test";
import { createAppFunctions } from "../core/app-functions.ts";
import { componentState, surfaceLinks } from "../core/decision-links.ts";
import { KIT_CATALOG_ID } from "../core/kit-catalog.ts";
import { MessageProcessor } from "../core/processor.ts";
import type { Component } from "../core/types.ts";
import { buildFlow, neighbours, pathThrough, summaryOf, withValues } from "./decision-flow.ts";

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
  return { p, flow };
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
  assert.equal(node("odenecek").reason, "tutar - indirim → 420 - 0");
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
  assert.deepEqual(near.to.map((x) => x.node.id), ["c:total"]);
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
