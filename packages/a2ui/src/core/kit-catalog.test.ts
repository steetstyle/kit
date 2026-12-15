import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readdirSync } from "node:fs";
import { checkAccessibility, describeKitCatalog, KIT_CATALOG_ID, KIT_CHART_CASES, KIT_COMPONENTS, KIT_EXCLUDED, KIT_PATTERNS, KIT_PATTERNS_EXCLUDED, KIT_VARIANTS_NOT_EXPOSED, kitButton, kitCatalogJson, readableTone, TONE, TONES_ON_SURFACE } from "./kit-catalog.ts";
import { MessageProcessor } from "./processor.ts";
import type { Component, RendererMessage } from "./types.ts";
import { KIT_VARIANTS } from "./kit-variants.ts";
import { createAppFunctions, KIT_APP_FUNCTIONS, KIT_EXCLUDED_WITHOUT_FUNCTIONS } from "./app-functions.ts";
// @ts-expect-error: a plain .mjs build script, no types
import { readKitVariants, renderKitVariants } from "../../scripts/kit-variants.mjs";

const tokens = JSON.parse(readFileSync(new URL("../../../tokens/tokens/kit.tokens.json", import.meta.url), "utf8"));
const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

/** Every Kit app function, recording its calls. */
const calls: [string, Record<string, unknown>][] = [];
const stubFunctions = () => createAppFunctions(Object.fromEntries(Object.keys(KIT_APP_FUNCTIONS).map((name) => [name, (args: Record<string, unknown>) => calls.push([name, args])])));

/** Lets AppCalls (run right after a message) finish. */
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

function run(components: Component[], dataModel?: Record<string, unknown>, appFunctions = stubFunctions()) {
  const sent: RendererMessage[] = [];
  const p = new MessageProcessor({ locale: "tr-TR", onMessage: (m) => sent.push(m), appFunctions });
  p.process({ version: "1.0", createSurface: { surfaceId: "s", catalogId: KIT_CATALOG_ID, components, dataModel } });
  const errorsNow = () => sent.filter((m) => "error" in m).map((m) => ("error" in m ? m.error.message : ""));
  return { p, errors: errorsNow(), errorsNow };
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
  // Nodes in react/shared.tsx are drawn on both platforms through their adapters (web/ui.tsx, native/ui.tsx).
  const shared = source("../react/shared.tsx");
  const web = source("../web/index.tsx") + source("../web/kit.tsx") + shared;
  const native = source("../native/index.tsx") + source("../native/kit.tsx") + shared;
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

/* ── Coverage: the catalog keeps up with Kit by itself ── */

const kitIds = readdirSync(new URL("../../../ui/src/components/", import.meta.url))
  .filter((f) => f.endsWith(".tsx") && !f.includes(".stories") && !f.includes(".test"))
  .map((f) => f.replace(/\.tsx$/, ""))
  .filter((id) => !["theme-provider", "toaster", "icon", "text"].includes(id));

test("every Kit component is in the A2UI catalog or excluded with a reason", () => {
  const covered = new Set(Object.values(KIT_COMPONENTS).flatMap((c) => c.kit));
  covered.add("toast"); // the web toaster file; see KIT_EXCLUDED.toast
  const missing = kitIds.filter((id) => !covered.has(id) && !(id in KIT_EXCLUDED));
  assert.deepEqual(missing, [], `Add these to a spec's \`kit\` list in kit-components.ts, or to KIT_EXCLUDED with a reason: ${missing.join(", ")}`);
  for (const id of [...covered, ...Object.keys(KIT_EXCLUDED)]) {
    if (id === "toast") continue;
    assert.ok(kitIds.includes(id), `"${id}" is not a Kit component (packages/ui/src/components/${id}.tsx)`);
  }
  for (const [id, why] of Object.entries(KIT_EXCLUDED)) assert.ok(why.length > 20, `${id} says why it is excluded`);
});

test("every chart case in the Kit catalog has an A2UI way to draw it", () => {
  const catalog = source("../../../examples/src/shared/catalog.ts");
  const cases = /chart: \{[^}]*?cases: \[([^\]]+)\]/s.exec(catalog)?.[1]?.match(/"(\w+)"/g)?.map((c) => c.slice(1, -1)) ?? [];
  assert.ok(cases.length >= 14, "read the chart cases");
  for (const c of cases) assert.ok(c in KIT_CHART_CASES, `chart case ${c}: say in KIT_CHART_CASES how an agent draws it`);
  const kinds = KIT_COMPONENTS.Chart!.props.kind!.values!;
  for (const [c, how] of Object.entries(KIT_CHART_CASES)) {
    const name = how.split(" ")[0]!;
    assert.ok(name in KIT_COMPONENTS, `${c}: ${name} is a catalog component`);
    const kind = /kind (\w+)/.exec(how)?.[1];
    if (kind) assert.ok(kinds.includes(kind), `${c}: Chart kind ${kind} exists`);
  }
});

test("every component's example is a complete, accessible surface", () => {
  for (const [name, spec] of Object.entries(KIT_COMPONENTS)) {
    const { p, errors } = run(spec.example.components, spec.example.dataModel);
    assert.deepEqual(errors, [], `${name}: ${errors.join(" / ")}`);
    const components = [...(p.getSurface("s")?.components.values() ?? [])];
    assert.ok(components.some((c) => c.id === "root"), `${name}: the example has a root`);
    assert.ok(components.some((c) => c.component === name), `${name}: the example shows a ${name}`);
    for (const c of components) {
      assert.ok(c.component in KIT_COMPONENTS, `${name}: ${c.component} is in the catalog`);
      for (const [prop, p2] of Object.entries(KIT_COMPONENTS[c.component]!.props)) {
        if (p2.required && c[prop] === undefined) assert.fail(`${name} example: "${c.id}" lacks required ${prop}`);
        if (p2.type === "enum" && c[prop] !== undefined) assert.ok(p2.values!.includes(String(c[prop])), `${name} example: ${c.id}.${prop} is one of ${p2.values!.join("|")}`);
      }
    }
  }
  // Without the names, the same examples are reported.
  const unnamed = Object.entries(KIT_COMPONENTS).filter(([, s]) => s.named);
  for (const [name, spec] of unnamed) {
    const root = { ...spec.example.components.find((c) => c.component === name)!, [spec.named!.prop]: undefined };
    assert.ok(checkAccessibility(root, () => undefined).length > 0, `${name} without ${spec.named!.prop} is reported`);
  }
});

test("kit-variants.ts is the Kit components' current cva variants", () => {
  assert.equal(source("./kit-variants.ts"), renderKitVariants(), "Run `pnpm --filter @kit/a2ui variants` (pnpm check does it).");
  assert.ok(Object.keys(readKitVariants()).includes("button"), "read Button's variants");
});

test("every variant group of a covered Kit component reaches the agent, or says why not", () => {
  const linked = new Set<string>();
  for (const spec of Object.values(KIT_COMPONENTS))
    for (const p of Object.values(spec.props)) {
      if (!p.kitVariant) continue;
      const key = `${p.kitVariant.file}.${p.kitVariant.group}`;
      linked.add(key);
      const group = (KIT_VARIANTS as Record<string, Record<string, { values: readonly string[] }>>)[p.kitVariant.file]?.[p.kitVariant.group];
      assert.ok(group, `${key} exists in kit-variants.ts`);
    }
  const covered = new Set(Object.values(KIT_COMPONENTS).flatMap((c) => c.kit));
  const missing: string[] = [];
  for (const [file, groups] of Object.entries(KIT_VARIANTS)) {
    if (!covered.has(file)) continue; // excluded components (KIT_EXCLUDED) take their reason from there
    for (const group of Object.keys(groups)) if (!linked.has(`${file}.${group}`) && !(`${file}.${group}` in KIT_VARIANTS_NOT_EXPOSED)) missing.push(`${file}.${group}`);
  }
  assert.deepEqual(missing, [], `Expose these with kv() in a spec, or list them in KIT_VARIANTS_NOT_EXPOSED with a reason: ${missing.join(", ")}`);
});

test("Button maps basic names, unknown values and icon-only sizes", () => {
  assert.deepEqual(kitButton(undefined, undefined, false), { variant: "secondary", size: "md" });
  assert.deepEqual(kitButton("borderless", "lg", false), { variant: "ghost", size: "lg" });
  assert.deepEqual(kitButton("destructive", "sm", true), { variant: "destructive", size: "icon-sm" });
  assert.deepEqual(kitButton("nope", "icon-lg", true), { variant: "secondary", size: "icon" });
  for (const v of KIT_VARIANTS.button.variant.values) assert.equal(kitButton(v, "md", false).variant, v, `${v} passes through`);
});

test("every Kit pattern and screen is an A2UI pattern or excluded with a reason", () => {
  const stories = ["patterns", "screens"].flatMap((dir) =>
    readdirSync(new URL(`../../../../apps/storybook/src/stories/${dir}/`, import.meta.url))
      .filter((f) => f.endsWith(".stories.tsx"))
      .map((f) => f.replace(/\.stories\.tsx$/, "")),
  );
  assert.ok(stories.length >= 5, "read the pattern and screen stories");
  const covered = new Set(Object.values(KIT_PATTERNS).flatMap((p) => p.kit ?? []));
  const missing = stories.filter((id) => !covered.has(id) && !(id in KIT_PATTERNS_EXCLUDED));
  assert.deepEqual(missing, [], `Add these to a pattern's \`kit\` list in kit-catalog.ts (with a pattern an agent can copy), or to KIT_PATTERNS_EXCLUDED with a reason: ${missing.join(", ")}`);
  for (const id of [...covered, ...Object.keys(KIT_PATTERNS_EXCLUDED)]) assert.ok(stories.includes(id), `"${id}" is a pattern or screen story`);
  for (const [id, why] of Object.entries(KIT_PATTERNS_EXCLUDED)) assert.ok(why.length > 20, `${id} says why it is excluded`);
});

/* ── App functions ── */

const call = (name: string, args: Record<string, unknown> = {}) => ({ "@call": name, args });
const button = (id: string, functionCall: unknown): Component[] => [
  { id, component: "Button", child: `${id}_t`, action: { functionCall } },
  { id: `${id}_t`, component: "Text", text: id },
];

test("an AppCall runs an immediate function once, with checked arguments", async () => {
  calls.length = 0;
  const { p, errors } = run([{ id: "root", component: "AppCall", call: call("showToast", { title: { "@path": "/msg" }, tone: "positive" }) }], { msg: "Rapor hazır" });
  assert.equal(calls.length, 0, "not while the message is processed");
  await tick();
  assert.deepEqual(errors, []);
  assert.deepEqual(calls, [["showToast", { title: "Rapor hazır", tone: "positive" }]]);
  // The same component again does not run twice; changed arguments do.
  p.process({ version: "1.0", updateComponents: { surfaceId: "s", components: [{ id: "root", component: "AppCall", call: call("showToast", { title: { "@path": "/msg" }, tone: "positive" }) }] } });
  await tick();
  assert.equal(calls.length, 1);
  p.process({ version: "1.0", updateComponents: { surfaceId: "s", components: [{ id: "root", component: "AppCall", call: call("showToast", { title: "İkinci" }) }] } });
  await tick();
  assert.equal(calls.length, 2);
});

test("an AppCall cannot start a function that waits for the user", async () => {
  calls.length = 0;
  const { errorsNow } = run([{ id: "root", component: "AppCall", call: call("sendChatMessage", { text: "Merhaba" }) }]);
  await tick();
  assert.match(errorsNow().join(), /sendChatMessage runs only when the user presses/);
  assert.equal(calls.length, 0);
});

test("a Button runs any app function when pressed; bad arguments go back to the agent", () => {
  calls.length = 0;
  const { p, errors } = run([{ id: "root", component: "Row", children: ["send", "bad"] }, ...button("send", call("sendChatMessage", { text: "Kargom nerede?" })), ...button("bad", call("navigate", { to: 5, extra: 1 }))]);
  assert.deepEqual(errors, []);
  assert.equal(calls.length, 0, "nothing runs before a press");
  p.dispatch("s", "send", { functionCall: call("sendChatMessage", { text: "Kargom nerede?" }) });
  assert.deepEqual(calls, [["sendChatMessage", { text: "Kargom nerede?" }]]);
  const sent: string[] = [];
  const q = new MessageProcessor({ appFunctions: stubFunctions(), onMessage: (m) => ("error" in m ? sent.push(m.error.message) : undefined) });
  q.process({ version: "1.0", createSurface: { surfaceId: "s", catalogId: KIT_CATALOG_ID, components: button("root", call("navigate", { to: 5, extra: 1 })) } });
  q.dispatch("s", "root", { functionCall: call("navigate", { to: 5, extra: 1 }) });
  assert.match(sent.join(), /navigate has no argument "extra"/);
  assert.match(sent.join(), /"to" must be a string/);
});

test("a binding never fires an app function while drawing", () => {
  calls.length = 0;
  const { errors } = run([{ id: "root", component: "Text", text: call("showToast", { title: "x" }) }]);
  assert.equal(calls.length, 0);
  assert.ok(errors.length === 0 || /runs from a Button/.test(errors.join()));
});

test("an app defines its own functions and decides which run when sent", async () => {
  calls.length = 0;
  const fns = createAppFunctions({
    sendChatMessage: { when: "immediate", run: (a) => calls.push(["sendChatMessage", a]) },
    addToCart: { description: "Adds a product to the cart.", args: { sku: { type: "string", required: true, description: "Product code." } }, when: "immediate", run: (a) => calls.push(["addToCart", a]) },
    refund: { description: "Refunds an order.", args: { order: { type: "string", required: true, description: "Order number." } }, run: (a) => calls.push(["refund", a]) },
  });
  assert.equal(fns.refund!.when, "userAction", "an app's own function waits for the user unless it says otherwise");
  const { errorsNow } = run(
    [
      { id: "root", component: "Column", children: ["a", "b", "c"] },
      { id: "a", component: "AppCall", call: call("sendChatMessage", { text: "Merhaba" }) },
      { id: "b", component: "AppCall", call: call("addToCart", { sku: "KUPA-01" }) },
      { id: "c", component: "AppCall", call: call("refund", { order: "1042" }) },
    ],
    undefined,
    fns,
  );
  await tick();
  assert.deepEqual(calls, [["sendChatMessage", { text: "Merhaba" }], ["addToCart", { sku: "KUPA-01" }]]);
  assert.match(errorsNow().join(), /refund runs only when the user presses/);
  const text = describeKitCatalog({ appFunctions: fns, patterns: false });
  assert.match(text, /- addToCart\(\{sku: string\}\): Adds a product to the cart\. \[runs when sent/);
  assert.match(text, /- refund\(\{order: string\}\): .*\[runs only from a Button/);
  assert.doesNotMatch(text, /- showToast/, "the agent sees only what this app offers");
  assert.throws(() => createAppFunctions({ mystery: () => {} }), /give it a description/);
});

test("every excluded Kit component is operated by an app function or says why not", () => {
  const operated = new Set(Object.values(KIT_APP_FUNCTIONS).flatMap((f) => f.kit ?? []));
  const missing = Object.keys(KIT_EXCLUDED).filter((id) => !operated.has(id) && !(id in KIT_EXCLUDED_WITHOUT_FUNCTIONS));
  assert.deepEqual(missing, [], `Give these an app function in KIT_APP_FUNCTIONS (kit: [...]) or a reason in KIT_EXCLUDED_WITHOUT_FUNCTIONS: ${missing.join(", ")}`);
  for (const id of [...operated, ...Object.keys(KIT_EXCLUDED_WITHOUT_FUNCTIONS)]) assert.ok(id in KIT_EXCLUDED, `${id} is an excluded Kit component`);
});

test("both Kit packages export every part the shared nodes use", () => {
  const parts = [...source("../react/shared.tsx").matchAll(/^  "(\w+)",$/gm)].map((m) => m[1]!);
  assert.ok(parts.length > 50, "read KIT_UI_PARTS");
  const exportsOf = (pkg: string) => {
    const dir = new URL(`../../../${pkg}/src/components/`, import.meta.url);
    return readdirSync(dir)
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => readFileSync(new URL(f, dir), "utf8"))
      .join("\n");
  };
  for (const pkg of ["ui", "ui-native"]) {
    const src = exportsOf(pkg);
    for (const part of parts) assert.match(src, new RegExp(`export (function|const) ${part}\\b|export \\{[^}]*\\b${part}\\b`), `${pkg} exports ${part}`);
  }
});
