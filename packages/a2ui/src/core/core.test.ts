import assert from "node:assert/strict";
import { test } from "node:test";
import { a2uiRegex, evaluate, formatDate, formatString } from "./functions.ts";
import { parseMarkdown } from "./markdown.ts";
import { getAt, resolvePath, setAt } from "./pointer.ts";
import { MessageProcessor, upgradeV091 } from "./processor.ts";
import { BASIC_CATALOG_ID, type RendererMessage } from "./types.ts";

const V = "1.0";
const fixedNow = () => new Date("2026-12-10T09:30:00.000Z");
function setup() {
  const sent: RendererMessage[] = [];
  const opened: string[] = [];
  const p = new MessageProcessor({ locale: "tr-TR", onMessage: (m) => sent.push(m), openUrl: (u) => opened.push(u), now: fixedNow });
  return { p, sent, opened };
}

test("JSON pointers: escape, relative paths, immutable writes, deletes", () => {
  const data = { a: { "b/c": 1, "t~x": 2 } };
  assert.equal(getAt(data, "/a/b~1c"), 1);
  assert.equal(getAt(data, "/a/t~0x"), 2);
  assert.equal(resolvePath("name", "/items/2"), "/items/2/name");
  assert.equal(resolvePath("/abs", "/items/2"), "/abs");
  const next = setAt(data, "/list/0/name", "Şule");
  assert.deepEqual(next.list, [{ name: "Şule" }], "numeric keys create arrays");
  assert.equal((data as Record<string, unknown>).list, undefined, "the original is not mutated");
  assert.deepEqual(setAt({ a: 1, b: 2 }, "/a", undefined), { b: 2 });
});

test("createSurface with inline data and components; dataModel applies first", () => {
  const { p } = setup();
  p.process({
    version: V,
    createSurface: {
      surfaceId: "s1",
      catalogId: BASIC_CATALOG_ID,
      dataModel: { user: { name: "Çağla" } },
      components: [{ id: "root", component: "Text", text: { "@path": "/user/name" } }],
    },
  });
  const s = p.getSurface("s1")!;
  assert.equal(p.evaluate("s1", s.components.get("root")!.text), "Çağla");
});

test("updateDataModel sets a path and null removes it; updates bump the revision", () => {
  const { p } = setup();
  p.process({ version: V, createSurface: { surfaceId: "s" } });
  const r0 = p.getRevision();
  p.process({ version: V, updateDataModel: { surfaceId: "s", path: "/cart/count", value: 3 } });
  assert.equal(getAt(p.getSurface("s")!.data, "/cart/count"), 3);
  p.process({ version: V, updateDataModel: { surfaceId: "s", path: "/cart/count", value: null } });
  assert.deepEqual(p.getSurface("s")!.data, { cart: {} });
  assert.ok(p.getRevision() > r0);
});

test("integrity, version and catalog errors go back to the agent", () => {
  const { p, sent } = setup();
  p.process({ version: V, createSurface: { surfaceId: "a" } });
  p.process({ version: V, createSurface: { surfaceId: "a" } });
  p.process({ version: V, updateComponents: { surfaceId: "nope", components: [{ id: "root", component: "Text", text: "x" }] } });
  p.process({ version: "2.0", createSurface: { surfaceId: "b" } });
  p.process({ version: V, createSurface: { surfaceId: "c", catalogId: "https://example.com/other.json" } });
  p.process({ version: V, deleteSurface: { surfaceId: "a" } });
  p.process({ version: V, createSurface: { surfaceId: "a" } });
  const codes = sent.map((m) => ("error" in m ? m.error.code : "action"));
  assert.deepEqual(codes, ["INTEGRITY_ERROR", "INTEGRITY_ERROR", "VALIDATION_FAILED", "VALIDATION_FAILED", "INTEGRITY_ERROR"]);
});

test("v0.9.1 messages are upgraded: path / call / checks, and an omitted value removes the key", () => {
  assert.deepEqual(upgradeV091({ text: { path: "/a" }, children: { path: "/items", componentId: "t" }, checks: [{ condition: { call: "required", args: { value: { path: "/x" } } }, message: "m" }] }), {
    text: { "@path": "/a" },
    children: { path: "/items", componentId: "t" },
    "@checks": [{ condition: { "@call": "required", args: { value: { "@path": "/x" } } }, message: "m" }],
  });
  const { p } = setup();
  p.process({ version: "v0.9.1", createSurface: { surfaceId: "old", catalogId: "https://a2ui.org/specification/v0_9_1/catalogs/basic/catalog.json" } });
  p.process({ version: "v0.9.1", updateDataModel: { surfaceId: "old", path: "/a", value: 1 } });
  p.process({ version: "v0.9.1", updateDataModel: { surfaceId: "old", path: "/a" } });
  assert.deepEqual(p.getSurface("old")!.data, {});
});

test("JSON Lines input is processed line by line", () => {
  const { p } = setup();
  p.process(`{"version":"1.0","createSurface":{"surfaceId":"j"}}\n{"version":"1.0","updateDataModel":{"surfaceId":"j","path":"/n","value":5}}`);
  assert.equal(getAt(p.getSurface("j")!.data, "/n"), 5);
});

test("templates: one scope per item, relative paths and @index", () => {
  const { p } = setup();
  p.process({ version: V, createSurface: { surfaceId: "t", dataModel: { orders: [{ no: "1042" }, { no: "1043" }] } } });
  const scopes = p.templateScopes("t", "/orders");
  assert.deepEqual(scopes, [{ base: "/orders/0", index: 0 }, { base: "/orders/1", index: 1 }]);
  assert.equal(p.evaluate("t", { "@path": "no" }, scopes[1]), "1043");
  assert.equal(p.evaluate("t", { "@call": "@index", args: { offset: 1 } }, scopes[1]), 2);
});

test("formatString interpolates paths, calls with named args and escapes", () => {
  const ctx = { data: { user: { name: "İlker" }, n: 3, when: "2026-12-10T12:00:00Z" }, scope: { base: "/" }, locale: "tr-TR" };
  assert.equal(formatString("Merhaba ${/user/name}, ${n} ürün", ctx), "Merhaba İlker, 3 ürün");
  assert.equal(formatString("\\${literal}", ctx), "${literal}");
  assert.equal(formatString("${formatDate(value:${/when}, format:'d MMMM yyyy')}", ctx), "10 Aralık 2026");
});

test("number, currency, date and plural formatting follow the locale", () => {
  const ctx = { data: {}, scope: { base: "/" }, locale: "tr-TR" };
  assert.equal(evaluate({ "@call": "formatNumber", args: { value: 1234.5, decimals: 2 } }, ctx), "1.234,50");
  assert.match(String(evaluate({ "@call": "formatCurrency", args: { value: 1249.9, currency: "TRY" } }, ctx)), /1\.249,90/);
  assert.equal(formatDate("2026-12-10T08:05:00", "EEEE HH:mm", "tr-TR"), "Perşembe 08:05");
  const en = { ...ctx, locale: "en-US" };
  assert.equal(evaluate({ "@call": "pluralize", args: { value: 1, one: "1 item", other: "many items" } }, en), "1 item");
  assert.equal(evaluate({ "@call": "pluralize", args: { value: 5, one: "1 item", other: "many items" } }, en), "many items");
});

test("checks: required, email, length, numeric, regex and logic", () => {
  const { p } = setup();
  p.process({ version: V, createSurface: { surfaceId: "f", dataModel: { email: "sule@", zip: "35000" } } });
  const field = {
    id: "email",
    component: "TextField",
    "@checks": [
      { condition: { "@call": "required", args: { value: { "@path": "/email" } } }, message: "E-posta gerekli." },
      { condition: { "@call": "email", args: { value: { "@path": "/email" } } }, message: "Geçerli bir e-posta yazın." },
    ],
  };
  assert.deepEqual(p.failedChecks("f", field), ["Geçerli bir e-posta yazın."]);
  p.write("f", { "@path": "/email" }, "sule@ornek.com");
  assert.deepEqual(p.failedChecks("f", field), []);
  const ctx = { data: { zip: "35000", age: "17" }, scope: { base: "/" } };
  assert.equal(evaluate({ "@call": "regex", args: { value: { "@path": "/zip" }, pattern: "^[0-9]{5}$" } }, ctx).valid, true);
  assert.equal(evaluate({ "@call": "numeric", args: { value: { "@path": "/age" }, min: 18 } }, ctx).valid, false);
  assert.equal(evaluate({ "@call": "length", args: { value: "çğış", max: 4 } }, ctx).valid, true);
  assert.equal(evaluate({ "@call": "and", args: { values: [true, { "@call": "not", args: { value: false } }] } }, ctx), true);
});

test("the regex dialect rejects backreferences, lookbehind, named groups and \\p", () => {
  for (const bad of ["(a)\\1", "(?<=a)b", "(?<n>a)", "\\p{L}", "(?i)a"]) assert.throws(() => a2uiRegex(bad), /does not allow/);
});

test("a Button action resolves its context and is sent with a timestamp", () => {
  const { p, sent } = setup();
  p.process({ version: V, createSurface: { surfaceId: "form", dataModel: { form: { email: "a@b.co" } } } });
  p.dispatch("form", "submit", { event: { name: "submit_form", context: { email: { "@path": "/form/email" }, source: "kit" } }, userMessage: "Gönder" });
  assert.deepEqual(sent, [
    { version: "1.0", action: { name: "submit_form", surfaceId: "form", sourceComponentId: "submit", timestamp: "2026-12-10T09:30:00.000Z", context: { email: "a@b.co", source: "kit" }, userMessage: "Gönder" } },
  ]);
});

test("openUrl runs only from a user action and only for http(s)", () => {
  const { p, sent, opened } = setup();
  p.process({ version: V, createSurface: { surfaceId: "u" } });
  assert.equal(p.evaluate("u", { "@call": "openUrl", args: { url: "https://a2ui.org" } }), undefined);
  assert.equal(opened.length, 0);
  assert.equal(sent.at(-1) && "error" in sent.at(-1)! && sent.at(-1)!.error.code, "EXPRESSION_ERROR");
  p.dispatch("u", "b", { functionCall: { "@call": "openUrl", args: { url: "https://a2ui.org" } } });
  p.dispatch("u", "b", { functionCall: { "@call": "openUrl", args: { url: "javascript:alert(1)" } } });
  assert.deepEqual(opened, ["https://a2ui.org"]);
});

test("sendDataModel surfaces are reported for the transport metadata", () => {
  const { p } = setup();
  p.process({ version: V, createSurface: { surfaceId: "a", sendDataModel: true, dataModel: { x: 1 } } });
  p.process({ version: V, createSurface: { surfaceId: "b", dataModel: { y: 2 } } });
  assert.deepEqual(p.clientDataModel(), { version: "1.0", surfaces: { a: { x: 1 } } });
});

test("markdown subset: headings, lists, emphasis, code, safe links only", () => {
  const blocks = parseMarkdown("# Sipariş\n\n**Kargo** _yolda_, `1042` no.\n\n- bir\n- iki\n\n[site](https://kit.dev) [kötü](javascript:x)");
  assert.equal(blocks[0].type, "heading");
  assert.equal(blocks[2].type, "list");
  const last = blocks[3];
  assert.ok(last.type === "paragraph" && last.children.some((c) => c.type === "link"));
  assert.ok(last.type === "paragraph" && !last.children.some((c) => c.type === "link" && c.href.startsWith("javascript")));
});
