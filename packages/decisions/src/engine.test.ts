import { test } from "node:test";
import assert from "node:assert/strict";
import { DecisionEngine, matchesEvent, type Timers } from "./engine.ts";
import type { DecisionGraph } from "./types.ts";

/** Manual clock and timers so delays and races are deterministic. */
function clock() {
  let now = Date.UTC(2026, 11, 15, 9, 0);
  let id = 0;
  const due = new Map<number, { at: number; fn: () => void }>();
  const timers: Timers = {
    set: (fn, ms) => (due.set(++id, { at: now + ms, fn }), id),
    clear: (h) => void due.delete(h as number),
  };
  return {
    now: () => now,
    timers,
    advance(ms: number) {
      now += ms;
      for (const [k, t] of [...due].sort((a, b) => a[1].at - b[1].at)) if (t.at <= now && due.has(k)) (due.delete(k), t.fn());
    },
  };
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const deferred = <T,>() => {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((a, b) => ((resolve = a), (reject = b)));
  return { promise, resolve, reject };
};

const cart: DecisionGraph = {
  inputs: {
    toplam: { type: "number", default: 0 },
    kupon: { type: "string", default: "" },
    durum: { type: "string", default: "" },
  },
  decisions: {
    indirim: {
      table: {
        hitPolicy: "FIRST",
        inputs: [{ expression: "kupon" }, { expression: "toplam" }],
        outputs: [{ name: "indirim" }],
        rules: [
          { when: ['"YUZDE10"', ">= 100"], then: ["toplam * 0.1"], annotation: "100 ₺ üstüne %10" },
          { when: ['"KARGO"', "-"], then: ["0"] },
          { when: ["-", "-"], then: ["0"] },
        ],
      },
    },
    odenecek: { expression: "toplam - indirim" },
    ucretsizKargo: { expression: 'odenecek >= 500 or kupon = "KARGO"' },
  },
  tests: [{ name: "kupon", inputs: { toplam: 200, kupon: "YUZDE10" }, expect: { odenecek: 180 } }],
};

test("decisions follow inputs, glitch-free and lazily", () => {
  const e = new DecisionEngine({ graph: cart });
  assert.equal(e.get("odenecek"), 0);
  e.set("toplam", 600);
  e.set("kupon", "YUZDE10");
  assert.equal(e.get("indirim"), 60);
  assert.equal(e.get("odenecek"), 540);
  assert.equal(e.get("ucretsizKargo"), true);
  assert.deepEqual(e.evaluate("odenecek", { inputs: { toplam: 50 } }), { odenecek: 50 });
  assert.equal(e.get("toplam"), 600, "evaluate changes nothing");
  // One change, every dependent recomputed once, in dependency order, journaled with the actor.
  const before = e.journal().at(-1)!.seq;
  e.set("toplam", 1000, { actor: "user" });
  const log = e.journal(before);
  assert.deepEqual(log.map((j) => `${j.kind}:${j.name}`), ["set:toplam", "decision:indirim", "decision:odenecek"]);
  assert.ok(log.every((j) => j.actor === "user"));
});

test("refused writes: wrong type and allowed values", () => {
  const e = new DecisionEngine({ graph: { inputs: { adet: { type: "number", allowed: "[1..10]" } } } });
  assert.match(e.set("adet", "üç")!.message, /is a number/);
  assert.match(e.set("adet", 11)!.message, /not allowed/);
  assert.equal(e.set("adet", 3), null);
  assert.equal(e.get("adet"), 3);
});

test("event descriptors match by token prefix (SCXML 3.12.1)", () => {
  assert.ok(matchesEvent("error", "error.execution"));
  assert.ok(matchesEvent("error.*", "error.execution"));
  assert.ok(matchesEvent("*", "anything"));
  assert.ok(!matchesEvent("err", "error.execution"));
  assert.ok(!matchesEvent("error.execution.x", "error.execution"));
});

test("run to completion: internal events finish before the next external one", () => {
  const order: string[] = [];
  const e = new DecisionEngine({
    graph: {
      inputs: { n: { type: "number", default: 0 } },
      rules: {
        a: { on: "go", do: [{ raise: "inner" }, { send: "outer" }, { log: '"a"' }] },
        inner: { on: "inner", do: [{ log: '"inner"' }] },
        outer: { on: "outer", do: [{ log: '"outer"' }] },
        // Guards are evaluated before any effect runs: b sees n = 0 even though c sets it first.
        c: { on: "go", do: [{ set: "n", to: "1" }] },
        b: { on: "go", when: "n = 0", do: [{ log: '"b saw 0"' }] },
      },
    },
  });
  e.subscribe(() => order.push("notify"));
  e.send("go");
  const logs = e.journal().filter((j) => j.kind === "log").map((j) => j.message);
  assert.deepEqual(logs, ["a", "b saw 0", "inner", "outer"]);
  assert.deepEqual(order, ["notify"], "one notification per run");
});

test("changed.<decision> events and a loop guard", () => {
  const e = new DecisionEngine({
    graph: {
      inputs: { toplam: { type: "number", default: 0 }, mesaj: { type: "string", default: "" }, n: { type: "number", default: 0 } },
      decisions: { buyuk: { expression: "toplam >= 500" } },
      rules: {
        bildir: { on: "changed.buyuk", when: "event.data.to = true", do: [{ set: "mesaj", to: '"Kargo bedava"' }] },
        sonsuz: { on: ["ping", "changed.n"], do: [{ set: "n", to: "n + 1" }] },
      },
    },
  });
  e.set("toplam", 600);
  assert.equal(e.get("mesaj"), "Kargo bedava");
  e.send("ping");
  assert.match(e.journal().at(-1)!.message!, /keep triggering each other/);
});

test("effects: if/else, errors stop the block and raise error.execution", () => {
  const e = new DecisionEngine({
    graph: {
      inputs: { x: { type: "number", default: 5 }, y: { type: "string", default: "" }, hata: { type: "string", default: "" } },
      rules: {
        r: { on: "go", do: [{ if: "x > 3", then: [{ set: "y", to: '"büyük"' }], else: [{ set: "y", to: '"küçük"' }] }, { set: "x", to: '"yazı"' }, { set: "y", to: '"ulaşılmaz"' }] },
        e: { on: "error", do: [{ set: "hata", to: "event.data.message" }] },
      },
    },
  });
  e.send("go");
  assert.equal(e.get("y"), "büyük");
  assert.match(e.get("hata") as string, /is a number/);
});

test("delayed send, replace by id and cancel", () => {
  const c = clock();
  const e = new DecisionEngine({
    now: c.now,
    timers: c.timers,
    graph: {
      inputs: { kaydedildi: { type: "number", default: 0 } },
      rules: {
        yaz: { on: "yazdi", do: [{ send: "kaydet", delayMs: 500, id: "debounce" }] },
        vazgec: { on: "vazgec", do: [{ cancel: "debounce" }] },
        kaydet: { on: "kaydet", do: [{ set: "kaydedildi", to: "kaydedildi + 1" }] },
      },
    },
  });
  e.send("yazdi");
  c.advance(300);
  e.send("yazdi");
  c.advance(300);
  assert.equal(e.get("kaydedildi"), 0, "the second send replaced the first (debounce)");
  c.advance(300);
  assert.equal(e.get("kaydedildi"), 1);
  e.send("yazdi");
  e.send("vazgec");
  c.advance(1000);
  assert.equal(e.get("kaydedildi"), 1);
  assert.equal(e.inspect().pending.sends.length, 0);
});

const search = (concurrency: "switch" | "queue" | "drop" | "parallel", fn: (q: string) => Promise<unknown>) =>
  new DecisionEngine({
    functions: { ara: (args) => fn(args.q as string) },
    graph: {
      inputs: { sonuc: { type: "any", default: null }, hata: { type: "string", default: "" } },
      rules: {
        ara: { on: "ara", do: [{ call: "ara", args: { q: "event.data.q" }, result: "sonuc", concurrency }] },
        hataYaz: { on: "error.call.ara", do: [{ set: "hata", to: "event.data.message" }] },
      },
    },
  });

test("switch: a newer call cancels the older one and its late result is dropped", async () => {
  const calls: { q: string; d: ReturnType<typeof deferred> }[] = [];
  const e = search("switch", (q) => {
    const d = deferred();
    calls.push({ q, d });
    return d.promise;
  });
  e.send("ara", { q: "ç" });
  e.send("ara", { q: "çay" });
  calls[1].d.resolve(["Çay"]);
  await tick();
  calls[0].d.resolve(["Çikolata"]);
  await tick();
  assert.deepEqual(e.get("sonuc"), ["Çay"]);
  const statuses = e.journal().filter((j) => j.kind === "call").map((j) => j.status);
  assert.deepEqual(statuses, ["started", "cancelled", "started", "done", "stale"]);
});

test("queue runs calls one after another; drop ignores calls while one runs", async () => {
  const seen: string[] = [];
  const pending: (() => void)[] = [];
  const slow = (q: string) => new Promise((r) => (seen.push(q), pending.push(() => r(q))));
  const q = search("queue", slow);
  q.send("ara", { q: "a" });
  q.send("ara", { q: "b" });
  assert.deepEqual(seen, ["a"]);
  pending.shift()!();
  await tick();
  assert.deepEqual(seen, ["a", "b"]);
  pending.shift()!();
  await tick();
  assert.equal(q.get("sonuc"), "b");

  seen.length = 0;
  const d = search("drop", slow);
  d.send("ara", { q: "a" });
  d.send("ara", { q: "b" });
  assert.deepEqual(seen, ["a"]);
  assert.equal(d.journal().filter((j) => j.status === "dropped").length, 1);
  pending.shift()!();
  await tick();
  assert.equal(d.get("sonuc"), "a");
});

test("errors and timeouts end as error events; the abort signal fires", async () => {
  const failing = search("switch", async () => {
    throw new Error("Sunucuya ulaşılamadı");
  });
  failing.send("ara", { q: "x" });
  await tick();
  assert.equal(failing.get("hata"), "Sunucuya ulaşılamadı");

  const c = clock();
  let aborted = false;
  const e = new DecisionEngine({
    now: c.now,
    timers: c.timers,
    functions: { yavas: (_a, ctx) => new Promise(() => ctx.signal.addEventListener("abort", () => (aborted = true))) },
    graph: {
      inputs: { hata: { type: "string", default: "" } },
      rules: { r: { on: "go", do: [{ call: "yavas", timeoutMs: 1000 }] }, h: { on: "error.call.yavas", do: [{ set: "hata", to: "event.data.message" }] } },
    },
  });
  e.send("go");
  c.advance(1000);
  assert.ok(aborted);
  assert.match(e.get("hata") as string, /Timed out after 1000 ms/);
});

test("results land inside a step: the done event writes the result before its rules run", async () => {
  const e = new DecisionEngine({
    functions: { fiyat: () => Promise.resolve(250) },
    graph: {
      inputs: { fiyat: { type: "number", default: 0 }, gordu: { type: "number", default: 0 } },
      rules: { al: { on: "al", do: [{ call: "fiyat", result: "fiyat" }] }, sonra: { on: "done.call.fiyat", do: [{ set: "gordu", to: "fiyat" }] } },
    },
  });
  e.send("al", null, { actor: "user", userActivation: true });
  await tick();
  assert.equal(e.get("gordu"), 250);
});

test("user activation lasts for the step the gesture started", async () => {
  const seen: boolean[] = [];
  const e = new DecisionEngine({
    functions: { kopyala: (_a, ctx) => void seen.push(ctx.event.userActivation) },
    graph: {
      rules: {
        a: { on: "tikla", do: [{ call: "kopyala", concurrency: "parallel" }, { raise: "ayniAdim" }, { send: "sonra" }] },
        b: { on: "ayniAdim", do: [{ call: "kopyala", concurrency: "parallel" }] },
        c: { on: "sonra", do: [{ call: "kopyala", concurrency: "parallel" }] },
      },
    },
  });
  e.send("tikla", null, { actor: "user", userActivation: true });
  await tick();
  assert.deepEqual(seen, [true, true, false], "raised events share the gesture's step; sent ones do not");
});

test("machines: entry/exit order, guards, eventless transitions, final state", () => {
  const e = new DecisionEngine({
    graph: {
      inputs: { odendi: { type: "boolean", default: false }, iz: { type: "list", default: [] } },
      decisions: { odemeAdimi: { expression: 'odeme = "kart"' } },
      machines: {
        odeme: {
          initial: "sepet",
          states: {
            sepet: { on: { devam: { target: "kart" } }, exit: [{ set: "iz", to: 'append(iz, "sepet çıkış")' }] },
            kart: {
              entry: [{ set: "iz", to: 'append(iz, "kart giriş")' }],
              on: { ode: [{ when: "event.data.tutar <= 0", do: [{ set: "iz", to: 'append(iz, "geçersiz")' }] }, { target: "onay", do: [{ set: "odendi", to: "true" }] }] },
            },
            onay: { always: [{ when: "odendi", target: "bitti" }] },
            bitti: { final: true },
          },
        },
      },
      rules: { tamam: { on: "done.state.odeme", do: [{ set: "iz", to: 'append(iz, "bitti")' }] } },
    },
  });
  assert.equal(e.get("odeme"), "sepet");
  e.send("devam");
  assert.equal(e.get("odemeAdimi"), true);
  e.send("ode", { tutar: 0 });
  assert.equal(e.get("odeme"), "kart");
  e.send("ode", { tutar: 120 });
  assert.equal(e.get("odeme"), "bitti");
  assert.deepEqual(e.get("iz"), ["sepet çıkış", "kart giriş", "geçersiz", "bitti"]);
});

test("source inputs read and write the host's data", () => {
  const data: Record<string, unknown> = { "/form/adet": 2 };
  let e!: DecisionEngine;
  e = new DecisionEngine({
    read: (p) => data[p],
    write: (p, v) => {
      data[p] = v;
      e.dataChanged([p]);
    },
    graph: {
      inputs: { adet: { type: "number", source: "/form/adet" } },
      decisions: { tutar: { expression: "adet * 50" } },
      rules: { artir: { on: "artir", do: [{ set: "adet", to: "adet + 1" }] } },
    },
  });
  assert.equal(e.get("tutar"), 100);
  data["/form/adet"] = 4;
  e.dataChanged(["/form"], { actor: "user" });
  assert.equal(e.get("tutar"), 200);
  e.send("artir");
  assert.equal(data["/form/adet"], 5);
  assert.equal(e.get("tutar"), 250);
  assert.equal(e.journal().filter((j) => j.kind === "set" && j.name === "adet").length, 2, "no duplicate entries for the engine's own write");
});

test("agent patches: revision check, atomic apply, embedded tests, journal", () => {
  const e = new DecisionEngine({ graph: cart });
  assert.equal(e.revision, 1);
  // A broken patch changes nothing and says where it is broken.
  const bad = e.apply([{ op: "setDecision", name: "odenecek", value: { expression: "toplam - indirm" } }], { baseRevision: 1, actor: "agent" });
  assert.equal(bad.ok, false);
  assert.match(!bad.ok && bad.problems ? bad.problems[0].message : "", /Unknown name "indirm"/);
  // A patch that breaks a test is refused.
  const failing = e.apply([{ op: "setTableRule", decision: "indirim", index: 0, rule: { when: ['"YUZDE10"', ">= 100"], then: ["toplam * 0.2"] } }], { baseRevision: 1, actor: "agent" });
  assert.equal(failing.ok, false);
  assert.deepEqual(!failing.ok && failing.failures?.[0], { test: "kupon", module: "main", name: "odenecek", expected: 180, actual: 160 });
  // A good patch: new rule plus updated tests together.
  const ok = e.apply(
    [
      { op: "insertTableRule", decision: "indirim", index: 1, rule: { when: ['"YUZDE20"', ">= 300"], then: ["toplam * 0.2"], annotation: "Kampanya" } },
      { op: "setTests", tests: [...cart.tests!, { name: "yüzde 20", inputs: { toplam: 300, kupon: "YUZDE20" }, expect: { odenecek: 240 } }] },
    ],
    { baseRevision: 1, actor: "agent" },
  );
  assert.deepEqual(ok, { ok: true, revision: 2, added: [], changed: ["indirim"], removed: [] });
  // Someone else's stale revision is a conflict.
  const stale = e.apply([{ op: "remove", name: "ucretsizKargo" }], { baseRevision: 1, actor: "agent" });
  assert.equal(!stale.ok && stale.conflict, true);
  const kinds = e.journal().filter((j) => j.actor === "agent").map((j) => `${j.kind}:${j.name}`);
  assert.deepEqual(kinds, ["rejected:revision 1", "rejected:revision 1", "patch:revision 2", "rejected:revision 2"]);
});

test("explain gives the decision tree with the table rows that matched", () => {
  const e = new DecisionEngine({ graph: cart });
  e.set("toplam", 200);
  e.set("kupon", "YUZDE10");
  const x = e.explain("odenecek", { actor: "agent" })!;
  assert.equal(x.value, 180);
  assert.equal(x.expression, "toplam - indirim");
  const indirim = x.requires.find((r) => r.name === "indirim")!;
  assert.equal(indirim.value, 20);
  assert.deepEqual(indirim.table!.hits, [0]);
  assert.equal(indirim.table!.rules[0].annotation, "100 ₺ üstüne %10");
  assert.deepEqual(indirim.table!.rules[0].entries, [true, true]);
  assert.ok(x.requires.find((r) => r.name === "toplam")!.requires.length === 0);
  // A what-if explanation does not change the engine.
  assert.equal(e.explain("odenecek", { inputs: { kupon: "" } })!.value, 200);
  assert.equal(e.get("odenecek"), 180);
  assert.equal(e.journal().filter((j) => j.kind === "read").length, 1, "only the read with an actor is journaled");
});

test("the live view marks what took part in the latest run", () => {
  const e = new DecisionEngine({ graph: cart });
  e.set("kupon", "KARGO", { actor: "agent" });
  const v = e.view();
  assert.deepEqual(v.active.sort(), ["kupon", "ucretsizKargo"]);
  assert.equal(v.values.ucretsizKargo, true);
});

test("machines survive a patch when their state still exists", () => {
  const graph: DecisionGraph = { machines: { adim: { initial: "a", states: { a: { on: { ileri: { target: "b" } } }, b: {} } } } };
  const e = new DecisionEngine({ graph });
  e.send("ileri");
  e.apply([{ op: "setMachine", name: "adim", value: { initial: "a", states: { a: {}, b: {}, c: {} } } }]);
  assert.equal(e.get("adim"), "b");
  e.apply([{ op: "setMachine", name: "adim", value: { initial: "a", states: { a: {}, c: {} } } }]);
  assert.equal(e.get("adim"), "a");
});

test("dispose stops timers and calls", async () => {
  const c = clock();
  let ran = 0;
  const e = new DecisionEngine({
    now: c.now,
    timers: c.timers,
    functions: { f: () => (ran++, Promise.resolve(1)) },
    graph: { rules: { r: { on: "go", do: [{ send: "later", delayMs: 10 }] }, l: { on: "later", do: [{ call: "f" }] } } },
  });
  e.send("go");
  e.dispose();
  c.advance(100);
  await tick();
  assert.equal(ran, 0);
});

test("an invalid graph from the app throws with every problem", () => {
  assert.throws(() => new DecisionEngine({ graph: { inputs: { a: {} }, rules: { a: { on: "x", do: [] } } } }), /already an input/);
});

test("every entry points back to what started it, so a viewer can group a run", async () => {
  const data: Record<string, unknown> = { "/adet": 1, "/indirimli": false };
  const e = new DecisionEngine({
    read: (p) => data[p],
    functions: { bildir: async () => "tamam" },
    graph: {
      inputs: { adet: { type: "number", source: "/adet" }, indirimli: { type: "boolean", source: "/indirimli" } },
      decisions: { tutar: { expression: "if indirimli then adet * 40 else adet * 50" } },
      rules: { haber: { on: "changed.tutar", do: [{ call: "bildir" }] } },
    },
  });
  e.get("tutar");
  const since = e.journal().at(-1)?.seq ?? 0;
  data["/adet"] = 3;
  data["/indirimli"] = true;
  e.dataChanged(["/adet", "/indirimli"], { actor: "user" });
  await tick();
  const run = e.journal(since);
  const root = run[0];
  assert.equal(root.kind, "set");
  assert.equal(root.cause, undefined);
  const rootOf = (seq: number): number => {
    const x = run.find((j) => j.seq === seq)!;
    return x.cause === undefined ? x.seq : rootOf(x.cause);
  };
  for (const j of run) assert.equal(rootOf(j.seq), root.seq, `${j.kind} ${j.name} ${j.status ?? ""}`);
  assert.deepEqual(
    run.map((j) => `${j.kind}:${j.name}${j.status ? `:${j.status}` : ""}`),
    ["set:adet", "set:indirimli", "decision:tutar", "event:changed.tutar:internal", "rule:haber", "call:bildir:started", "call:bildir:done", "event:done.call.bildir:external"],
  );
});
