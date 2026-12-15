import assert from "node:assert/strict";
import { test } from "node:test";
import { createAppFunctions } from "./app-functions.ts";
import { describeKitCatalog, KIT_CATALOG_ID } from "./kit-catalog.ts";
import { MessageProcessor } from "./processor.ts";
import type { Component, RendererMessage } from "./types.ts";

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

const graph = {
  inputs: { toplam: { type: "number", source: "/sepet/toplam" }, kupon: { type: "string", source: "/kupon", default: "" }, mesaj: { type: "string", default: "" } },
  decisions: {
    indirim: {
      table: {
        hitPolicy: "FIRST",
        inputs: [{ expression: "kupon" }, { expression: "toplam" }],
        outputs: [{ name: "indirim" }],
        rules: [
          { when: ['"YUZDE10"', ">= 100"], then: ["toplam * 0.1"] },
          { when: ["-", "-"], then: ["0"] },
        ],
      },
    },
    odenecek: { expression: "toplam - indirim" },
    kargoUcretsiz: { expression: "odenecek >= 500" },
  },
  rules: {
    uygula: { on: "kuponUygula", do: [{ set: "kupon", to: "event.data.kod" }, { call: "showToast", args: { title: '"Kupon uygulandı"' } }] },
    haberVer: { on: "changed.kargoUcretsiz", when: "kargoUcretsiz", do: [{ call: "sendToAgent", args: { name: '"kargoBedava"', context: "{odenecek: odenecek}" } }] },
  },
  tests: [{ inputs: { toplam: 200, kupon: "YUZDE10" }, expect: { odenecek: 180 } }],
};

function setup(extra: Component[] = []) {
  const sent: RendererMessage[] = [];
  const ran: [string, Record<string, unknown>][] = [];
  const appFunctions = createAppFunctions({
    showToast: (args) => void ran.push(["showToast", args]),
    sendChatMessage: (args) => void ran.push(["sendChatMessage", args]),
  });
  const p = new MessageProcessor({ locale: "tr-TR", onMessage: (m) => sent.push(m), appFunctions, now: () => new Date("2026-12-15T09:00:00Z") });
  const components: Component[] = [
    { id: "root", component: "Column", children: ["rules", "total", "free"] },
    { id: "rules", component: "Decisions", graph },
    { id: "total", component: "Text", text: { "@call": "decide", args: { name: "odenecek" } } },
    { id: "free", component: "Show", when: { "@call": "decide", args: { name: "kargoUcretsiz" } }, child: "freeText" },
    { id: "freeText", component: "Text", text: "Kargo bedava" },
    ...extra,
  ];
  p.process({ version: "1.0", createSurface: { surfaceId: "s", catalogId: KIT_CATALOG_ID, components, dataModel: { sepet: { toplam: 300 }, kupon: "" } } });
  const errors = () => sent.filter((m) => "error" in m).map((m) => ("error" in m ? m.error.message : ""));
  const value = (id: string, prop: string) => p.evaluate("s", p.getSurface("s")!.components.get(id)![prop]);
  let n = 0;
  const callFn = (name: string, args: Record<string, unknown> = {}, catalogId = KIT_CATALOG_ID, surfaceId: string | undefined = "s") => {
    const functionCallId = `f${++n}`;
    p.process({ version: "1.0", callRendererFunction: { surfaceId, functionCallId, callFunction: { "@call": name, catalogId, args } } });
    const r = sent.findLast((m) => "rendererFunctionResponse" in m && m.rendererFunctionResponse.functionCallId === functionCallId);
    assert.ok(r && "rendererFunctionResponse" in r, "a response is always sent");
    return r.rendererFunctionResponse;
  };
  return { p, sent, ran, errors, value, callFn };
}

test("a Decisions component drives values and visibility from the data model", () => {
  const { p, errors, value } = setup();
  assert.deepEqual(errors(), []);
  assert.equal(value("total", "text"), 300);
  assert.equal(value("free", "when"), false);
  // The user types: the input writes the data model and the graph follows.
  p.write("s", { "@path": "/sepet/toplam" }, 600);
  assert.equal(value("total", "text"), 600);
  assert.equal(value("free", "when"), true);
  const log = p.decisions("s")!.journal();
  assert.ok(log.some((j) => j.kind === "set" && j.name === "toplam" && j.actor === "user"));
  // The agent updates the data model: journaled as the agent's.
  p.process({ version: "1.0", updateDataModel: { surfaceId: "s", path: "/sepet", value: { toplam: 100 } } });
  assert.equal(value("total", "text"), 100);
  assert.equal(p.decisions("s")!.journal().at(-2)!.actor, "agent");
});

test("emit from a Button runs rules in the user's step; app functions and sendToAgent run from the graph", async () => {
  const { p, sent, ran, value } = setup();
  p.dispatch("s", "apply", { functionCall: { "@call": "emit", args: { event: "kuponUygula", data: { kod: "YUZDE10" } } } });
  assert.equal(p.getSurface("s")!.data.kupon, "YUZDE10", "set writes back to the data model");
  assert.equal(value("total", "text"), 270);
  await tick();
  assert.deepEqual(ran, [["showToast", { title: "Kupon uygulandı" }]]);
  p.write("s", { "@path": "/sepet/toplam" }, 1000);
  await tick();
  const action = sent.find((m) => "action" in m);
  assert.deepEqual(action && "action" in action ? [action.action.name, action.action.context] : [], ["kargoBedava", { odenecek: 900 }]);
});

test("emit is refused while drawing; decide reports unknown names", () => {
  const { p, errors } = setup([{ id: "bad", component: "Text", text: { "@call": "emit", args: { event: "x" } } }, { id: "typo", component: "Text", text: { "@call": "decide", args: { name: "odencek" } } }]);
  p.evaluate("s", p.getSurface("s")!.components.get("bad")!.text);
  p.evaluate("s", p.getSurface("s")!.components.get("typo")!.text);
  assert.match(errors().join(" | "), /emit runs from a Button's action/);
  assert.match(errors().join(" | "), /no input or decision is named "odencek"/);
});

test("a userAction app function needs the user's own step, not the agent's event", async () => {
  const { p, ran, callFn } = setup();
  callFn("decisionsPatch", { baseRevision: 1, ops: [{ op: "setRule", name: "gonder", value: { on: "gonder", do: [{ call: "sendChatMessage", args: { text: '"Merhaba"' } }] } }] });
  const r = callFn("decisionsSend", { event: "gonder" }) as { value: { journal: { kind: string; status?: string; message?: string }[] } };
  assert.match(r.value.journal.find((j) => j.kind === "call" && j.status === "error")?.message ?? "", /runs only right after the user presses/);
  p.dispatch("s", "send", { functionCall: { "@call": "emit", args: { event: "gonder" } } });
  await tick();
  assert.deepEqual(ran, [["sendChatMessage", { text: "Merhaba" }]]);
});

test("a broken graph is reported and the previous one stays", () => {
  const { p, errors, value } = setup();
  p.process({ version: "1.0", updateComponents: { surfaceId: "s", components: [{ id: "rules", component: "Decisions", graph: { ...graph, decisions: { ...graph.decisions, odenecek: { expression: "toplam - indrim" } } } }] } });
  assert.match(errors().at(-1)!, /Decisions "rules" was not applied .*Unknown name "indrim"/);
  assert.equal(value("total", "text"), 300);
});

test("the agent inspects, explains, simulates and patches over callRendererFunction", () => {
  const { callFn, value } = setup();
  const inspect = callFn("decisionsInspect").value as { revision: number; decisions: Record<string, { value: unknown }> };
  assert.equal(inspect.revision, 1);
  assert.equal(inspect.decisions.odenecek.value, 300);

  const explain = callFn("decisionsExplain", { name: "odenecek", inputs: { kupon: "YUZDE10" } }).value as { value: number; requires: { name: string; table?: { hits: number[] } }[] };
  assert.equal(explain.value, 270);
  assert.deepEqual(explain.requires.find((r) => r.name === "indirim")!.table!.hits, [0]);
  assert.deepEqual(callFn("decisionsEvaluate", { names: ["odenecek", "kargoUcretsiz"], inputs: { toplam: 800 } }).value, { odenecek: 800, kargoUcretsiz: true });

  const ok = callFn("decisionsPatch", { baseRevision: 1, ops: [{ op: "setDecision", name: "kargoUcretsiz", value: { expression: "odenecek >= 250" } }] }).value as { ok: boolean; revision: number; journal: { kind: string; name: string }[] };
  assert.equal(ok.ok, true);
  assert.equal(ok.revision, 2);
  // The patch, the value it changed, and the rule that change started: the whole chain, attributed to the agent.
  assert.deepEqual(ok.journal.map((j) => `${j.kind}:${j.name}`), ["patch:revision 2", "decision:kargoUcretsiz", "event:changed.kargoUcretsiz", "rule:haberVer", "call:sendToAgent"]);
  assert.equal(value("free", "when"), true, "the UI follows the agent's change");

  const conflict = callFn("decisionsPatch", { baseRevision: 1, ops: [{ op: "remove", name: "kargoUcretsiz" }] }).value as { ok: boolean; conflict: boolean; revision: number };
  assert.deepEqual([conflict.ok, conflict.conflict, conflict.revision], [false, true, 2]);
});

test("callRendererFunction errors are answers, not silence", () => {
  const { callFn } = setup();
  assert.equal(callFn("decisionsHack").error!.code, "UNKNOWN_FUNCTION");
  assert.equal(callFn("formatNumber", { value: 1 }).error!.code, "UNKNOWN_FUNCTION");
  assert.equal(callFn("decisionsInspect", {}, "other-catalog").error!.code, "INVALID_FUNCTION_CALL");
  assert.match(callFn("decisionsInspect", {}, KIT_CATALOG_ID, "nope").error!.message, /surfaceId/);
  assert.match(callFn("decisionsPatch", { ops: [] }).error!.message, /baseRevision/);
  assert.match(callFn("decisionsExplain", { name: "yok" }).error!.message, /Nothing is named/);
});

test("the agent can build a graph with functions alone, then use it", () => {
  const sent: RendererMessage[] = [];
  const p = new MessageProcessor({ onMessage: (m) => sent.push(m) });
  p.process({ version: "1.0", createSurface: { surfaceId: "t", catalogId: KIT_CATALOG_ID, components: [{ id: "root", component: "Text", text: { "@call": "decide", args: { name: "selam" } } }] } });
  p.process({ version: "1.0", callRendererFunction: { surfaceId: "t", functionCallId: "a", callFunction: { "@call": "decisionsPatch", catalogId: KIT_CATALOG_ID, args: { baseRevision: 0, ops: [{ op: "setDecision", name: "selam", value: { expression: '"Günaydın"' } }] } } } });
  assert.equal(p.evaluate("t", { "@call": "decide", args: { name: "selam" } }), "Günaydın");
});

test("deleting the surface stops its engine", () => {
  const { p } = setup();
  const engine = p.decisions("s")!;
  p.process({ version: "1.0", deleteSurface: { surfaceId: "s" } });
  assert.equal(p.decisions("s"), undefined);
  engine.send("kuponUygula", { kod: "YUZDE10" });
  assert.equal(engine.get("kupon"), "", "a disposed engine does nothing");
});

test("the catalog text teaches the agent the decision language", () => {
  const text = describeKitCatalog();
  for (const word of ["Decisions", "Show", "decide", "emit", "decisionsPatch", "hitPolicy", "baseRevision"]) assert.ok(text.includes(word), word);
});
