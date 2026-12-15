import { test } from "node:test";
import assert from "node:assert/strict";
import { analyse, graphView, merge } from "./graph.ts";
import { checkGraph } from "./index.ts";
import type { DecisionGraph } from "./types.ts";

const cart: DecisionGraph = {
  inputs: { toplam: { type: "number", source: "/sepet/toplam" }, kupon: { type: "string", default: "" } },
  decisions: {
    indirim: { expression: 'if kupon = "YUZDE10" then toplam * 0.1 else 0' },
    odenecek: { expression: "toplam - indirim" },
    kargo: { table: { hitPolicy: "FIRST", inputs: [{ expression: "odenecek" }], outputs: [{ name: "kargo" }], rules: [{ when: [">= 500"], then: ["0"] }, { when: ["-"], then: ["49.9"] }] } },
  },
  rules: { kuponDegisti: { on: "changed.indirim", when: "indirim > 0", do: [{ call: "showToast", args: { message: '"Kupon uygulandı"' } }] } },
};

test("requirements come from the FEEL, in dependency order", () => {
  const m = merge(new Map([["main", cart]]));
  const s = analyse(m);
  assert.deepEqual([...s.requires.get("odenecek")!].sort(), ["indirim", "toplam"]);
  assert.deepEqual([...s.requires.get("kargo")!], ["odenecek"]);
  assert.ok(s.order.indexOf("indirim") < s.order.indexOf("odenecek") && s.order.indexOf("odenecek") < s.order.indexOf("kargo"));
  assert.deepEqual([...s.watches.get("kuponDegisti")!], ["indirim"]);
  assert.deepEqual([...s.calls.get("kuponDegisti")!], ["showToast"]);
});

test("problems point at the exact place", () => {
  const p = checkGraph({
    inputs: { "kötü ad": {}, x: { type: "numbr" as "number" } },
    decisions: {
      a: { expression: "b + 1" },
      b: { expression: "a + 1" },
      c: { expression: "nope * 2" },
      d: { expression: "1 +" },
      e: { table: { inputs: [{ expression: "x" }], outputs: [{ name: "o" }], rules: [{ when: ["<"], then: ["1", "2"] }] } },
      f: {},
    },
    rules: { r: { on: "changed.zzz", do: [{ set: "a", to: "1" }] } },
    machines: { m: { initial: "yok", states: { acik: { on: { kapat: { target: "kapali" } } } } } },
  });
  const at = (path: string) => p.filter((x) => x.path.startsWith(path)).map((x) => x.message).join(" | ");
  assert.match(at("main.inputs.kötü ad"), /not a FEEL name/);
  assert.match(at("main.inputs.x.type"), /Type must be/);
  assert.match(at("main.decisions.a"), /circle: a → b → a/);
  assert.match(at("main.decisions.c"), /Unknown name "nope"/);
  assert.match(at("main.decisions.d.expression"), /FEEL/);
  assert.match(at("main.decisions.e.table.rules[0]"), /FEEL|one expression per output/);
  assert.match(at("main.decisions.f"), /exactly one of/);
  assert.match(at("main.rules.r.on"), /not a decision/);
  assert.match(at("main.rules.r.do[0].set"), /it is a decision/);
  assert.match(at("main.machines.m.initial"), /not one of the states/);
  assert.match(at("main.machines.m.states.acik.on.kapat[0].target"), /not a state/);
});

test("names are unique across modules", () => {
  const p = checkGraph({ a: { inputs: { x: {} } }, b: { decisions: { x: { expression: "1" } } } }, { modules: true });
  assert.match(p[0].message, /already an input in module "a"/);
});

test("the view lays the graph out in layers with typed edges", () => {
  const m = merge(new Map([["main", cart]]));
  const v = graphView(m, analyse(m));
  const node = (id: string) => v.nodes.find((n) => n.id === id)!;
  assert.equal(node("toplam").layer, 0);
  assert.equal(node("indirim").layer, 1);
  assert.equal(node("odenecek").layer, 2);
  assert.equal(node("kargo").layer, 3);
  assert.equal(node("kargo").detail, "FIRST · 2 rules");
  assert.equal(node("fn:showToast").kind, "function");
  assert.ok(v.edges.some((e) => e.from === "indirim" && e.to === "kuponDegisti" && e.kind === "triggers"));
  assert.ok(v.edges.some((e) => e.from === "kuponDegisti" && e.to === "fn:showToast" && e.kind === "calls"));
});
