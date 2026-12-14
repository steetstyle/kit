import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkAccessibility, describeKitCatalog, KIT_CATALOG_ID, KIT_COMPONENTS, KIT_PATTERNS, kitCatalogJson, readableTone, TONE, TONES_ON_SURFACE } from "./kit-catalog.ts";
import { MessageProcessor } from "./processor.ts";
import type { Component, RendererMessage } from "./types.ts";

const tokens = JSON.parse(readFileSync(new URL("../../../tokens/tokens/kit.tokens.json", import.meta.url), "utf8"));
const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

function run(components: Component[], dataModel?: Record<string, unknown>) {
  const sent: RendererMessage[] = [];
  const p = new MessageProcessor({ locale: "tr-TR", onMessage: (m) => sent.push(m) });
  p.process({ version: "1.0", createSurface: { surfaceId: "s", catalogId: KIT_CATALOG_ID, components, dataModel } });
  return { p, errors: sent.filter((m) => "error" in m).map((m) => ("error" in m ? m.error.message : "")) };
}

test("the Kit catalog id is accepted by default", () => {
  const { p, errors } = run([{ id: "root", component: "Text", text: "Merhaba" }]);
  assert.deepEqual(errors, []);
  assert.equal(p.getSurface("s")?.catalogId, KIT_CATALOG_ID);
});

test("every pattern is a complete, accessible surface made of catalog components", () => {
  for (const [name, pattern] of Object.entries(KIT_PATTERNS)) {
    const { p, errors } = run(pattern.components, pattern.dataModel);
    assert.deepEqual(errors, [], `${name}: ${errors.join(" / ")}`);
    const components = [...(p.getSurface("s")?.components.values() ?? [])];
    assert.ok(components.some((c) => c.id === "root"), `${name} has a root`);
    for (const c of components) {
      assert.ok(c.component in KIT_COMPONENTS, `${name}: ${c.component} is in the catalog`);
      for (const ref of [c.child, c.trailing, c.footer, c.action, ...(Array.isArray(c.children) ? c.children : [])]) {
        if (typeof ref === "string") assert.ok(p.getSurface("s")?.components.has(ref), `${name}: "${c.id}" points to "${ref}", which exists`);
      }
    }
  }
});

test("accessibility problems go back to the agent and still draw", () => {
  const { p, errors } = run([
    { id: "root", component: "Column", children: ["in", "img", "icon_btn", "chart", "modal", "row"] },
    { id: "in", component: "TextField", value: { "@path": "/x" } },
    { id: "img", component: "Image", url: "https://example.com/a.png" },
    { id: "icon_btn", component: "Button", child: "ic", action: { event: { name: "x" } } },
    { id: "ic", component: "Icon", name: "close" },
    { id: "chart", component: "Chart", kind: "bar", data: [], x: "ay", series: [] },
    { id: "modal", component: "Modal", trigger: "icon_btn", content: "in" },
    { id: "row", component: "Item", title: "Bildirim", action: { event: { name: "open" } }, trailing: "sw" },
    { id: "sw", component: "Switch", label: "Açık" },
  ]);
  assert.equal(p.getSurface("s")?.components.size, 9, "nothing is dropped");
  for (const id of ["in", "img", "icon_btn", "chart", "modal", "row"]) assert.ok(errors.some((e) => e.includes(`"${id}"`)), `reported: ${id}`);
  assert.ok(errors.every((e) => e.startsWith("Accessibility: ")));
});

test("a label, a text child or @accessibility.label satisfies the checks", () => {
  const get = () => undefined;
  assert.deepEqual(checkAccessibility({ id: "a", component: "Image", url: "x", description: "" }, get), [], 'description "" marks decorative');
  assert.deepEqual(checkAccessibility({ id: "a", component: "Select", options: [], "@accessibility": { label: "Şehir" } }, get), []);
  const parts: Record<string, Component> = { row: { id: "row", component: "Row", children: ["i", "t"] }, i: { id: "i", component: "Icon", name: "add" }, t: { id: "t", component: "Text", text: "Ekle" } };
  assert.deepEqual(checkAccessibility({ id: "b", component: "Button", child: "row" }, (id) => parts[id]), [], "an icon and a text name the button");
  assert.deepEqual(checkAccessibility({ id: "b", component: "Button", child: "later" }, get), [], "a child still streaming is not reported");
});

test("text tones follow the token file's measured pairs", () => {
  const pairs = new Map<string, string[]>(tokens.pairs.text);
  const fill: Record<string, string> = { "surface-1": "surface-1", "surface-2": "surface-2", "surface-3": "surface-3", popover: "surface-popover", neutral: "neutral-subtle", brand: "brand-subtle", positive: "positive-subtle", warning: "warning-subtle", negative: "negative-subtle", info: "info-subtle" };
  const role = (t: string) => (t === "default" ? "on-surface" : `on-surface-${t}`);
  for (const [surface, tones] of Object.entries(TONES_ON_SURFACE)) {
    if (surface === "none") continue;
    for (const t of tones) assert.ok(pairs.get(role(t))?.includes(fill[surface]), `${t} on ${surface} is a measured pair`);
  }
  assert.equal(readableTone("brand", "negative"), "default", "unreadable tones fall back");
  assert.equal(readableTone("negative", "negative"), "negative");
  assert.equal(readableTone("none", "teal"), "default", "unknown tones fall back");
  assert.equal(TONE.length, 8);
});

test("web and native draw every catalog component", () => {
  const web = source("../web/index.tsx") + source("../web/kit.tsx");
  const native = source("../native/index.tsx") + source("../native/kit.tsx");
  for (const name of Object.keys(KIT_COMPONENTS)) {
    const entry = new RegExp(`^\\s+${name}: `, "m");
    assert.match(web, entry, `web draws ${name}`);
    assert.match(native, entry, `native draws ${name}`);
  }
});

test("the agent's description lists every component, token and pattern", () => {
  const text = describeKitCatalog();
  for (const name of Object.keys(KIT_COMPONENTS)) assert.ok(text.includes(`- ${name}: `), name);
  for (const name of Object.keys(KIT_PATTERNS)) assert.ok(text.includes(`- ${name}: `), name);
  assert.ok(text.includes(KIT_CATALOG_ID));
  const json = JSON.parse(JSON.stringify(kitCatalogJson()));
  assert.equal(json.catalogId, KIT_CATALOG_ID);
  assert.ok(json.components.Chart.props.title.required);
});
