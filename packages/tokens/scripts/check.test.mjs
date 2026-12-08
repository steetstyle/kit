import assert from "node:assert/strict";
import { test } from "node:test";
import { createChecker, splitClass } from "./check.mjs";

const { checkSource, checkClassList } = createChecker();
const rules = (cls) => checkClassList(cls).map((f) => f.rule);

test("splitClass is bracket aware", () => {
  assert.deepEqual(splitClass("md:data-[state=open]:bg-brand"), { variants: ["md", "data-[state=open]"], utility: "bg-brand" });
  assert.deepEqual(splitClass("[&:hover>svg]:size-icon-md"), { variants: ["[&:hover>svg]"], utility: "size-icon-md" });
});

test("role tokens pass", () => {
  assert.deepEqual(rules("bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-pressed h-control-md px-inset-control rounded-md text-label"), []);
  assert.deepEqual(rules("bg-surface-1 text-on-surface border border-line shadow-overlay"), []);
  assert.deepEqual(rules("bg-negative-subtle text-on-surface-negative"), []);
  assert.deepEqual(rules("hover:bg-overlay-hover text-on-surface-subtle"), []);
  assert.deepEqual(rules("disabled:bg-disabled disabled:text-on-disabled"), []);
});

test("palette classes are errors with a suggestion", () => {
  const f = checkClassList("bg-zinc-900 text-white");
  assert.deepEqual(f.map((x) => x.rule), ["palette-class", "palette-class"]);
  assert.match(f[1].message, /text-on-brand/);
  assert.deepEqual(rules("hover:border-red-500/50"), ["palette-class"]);
});

test("arbitrary values are errors, data-[...] variants are not", () => {
  assert.deepEqual(rules("h-[40px]"), ["arbitrary-value"]);
  assert.deepEqual(rules("bg-[#7c3aed]"), ["arbitrary-value"]);
  assert.deepEqual(rules("data-[state=open]:bg-selected"), []);
  assert.deepEqual(rules("w-[var(--kit-sidebar)]"), []);
});

test("family is in the name", () => {
  assert.deepEqual(rules("bg-on-surface"), ["family"]);
  assert.deepEqual(rules("text-brand"), ["family"]);
  assert.deepEqual(rules("border-brand"), ["family"]);
  assert.deepEqual(rules("border-on-surface"), ["family"]);
  assert.deepEqual(rules("text-line"), ["family"]);
  assert.deepEqual(rules("fill-chart-1 bg-chart-2"), []);
  assert.deepEqual(rules("fill-inverse"), []);
});

test("content is named after its fill", () => {
  assert.deepEqual(rules("bg-brand text-on-surface"), ["pair"]);
  assert.deepEqual(rules("bg-negative text-on-inverse"), ["pair"]);
  assert.deepEqual(rules("bg-brand-subtle text-on-surface"), []);
  assert.deepEqual(rules("bg-brand-mark text-on-brand"), ["pair"]);
  assert.deepEqual(rules("bg-warning text-on-warning"), []);
  assert.match(checkClassList("bg-brand text-on-surface")[0].message, /text-on-brand/);
});

test("pair rule respects variants", () => {
  assert.deepEqual(rules("bg-surface-1 text-on-surface data-[state=checked]:bg-brand data-[state=checked]:text-on-brand"), []);
  assert.deepEqual(rules("hover:bg-brand-hover text-on-brand bg-brand"), []);
});

test("dark:, case transforms, type and shadow scales", () => {
  assert.deepEqual(rules("dark:bg-surface-2"), ["dark-variant"]);
  assert.deepEqual(rules("uppercase"), ["case-transform"]);
  assert.deepEqual(rules("text-sm"), ["type-scale"]);
  assert.deepEqual(rules("shadow-md"), ["shadow-scale"]);
  assert.deepEqual(rules("disabled:opacity-50"), ["disabled-opacity"]);
});

test("raw colours in source are errors; kit-allow suppresses", () => {
  const src = `const a = { color: "#ff0000" };\n// kit-allow: chart library needs a hex\nconst b = "#00ff00";\n`;
  const f = checkSource(src, "x.tsx");
  assert.equal(f.length, 1);
  assert.equal(f[0].line, 1);
  assert.equal(f[0].rule, "raw-color");
});

test("findings carry file, line and column", () => {
  const f = checkSource(`export const X = () => <div className="bg-zinc-100 p-4" />;\n`, "a.tsx");
  assert.equal(f[0].file, "a.tsx");
  assert.equal(f[0].line, 1);
  assert.ok(f[0].col > 1);
});

test("strict sizes flag raw heights only when asked", () => {
  assert.deepEqual(rules("h-9"), []);
  const strict = createChecker(undefined, { strictSizes: true });
  assert.deepEqual(strict.checkClassList("h-9 w-full").map((f) => f.rule), ["raw-size"]);
});
