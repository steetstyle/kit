// Web and native packages expose the same components and exports, except the
// differences listed (with a reason) in parity.json.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = new URL("..", import.meta.url).pathname;
const parity = JSON.parse(readFileSync(join(root, "parity.json"), "utf8"));
const dir = (p) => join(root, p, "src", "components");
const comps = (p) => readdirSync(dir(p)).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(".tsx", ""));
const exportsOf = (p, c) => {
  const src = readFileSync(join(dir(p), `${c}.tsx`), "utf8");
  const named = [...src.matchAll(/export (?:function|const|type|interface) (\w+)/g)].map((m) => m[1]);
  const lists = [...src.matchAll(/export (?:type )?\{([^}]+)\}/g)].flatMap((m) => m[1].split(",").map((x) => x.trim().split(/\s+as\s+/).pop()));
  return [...named, ...lists].filter((n) => n && !n.endsWith("Props"));
};

const web = comps("packages/ui");
const native = comps("packages/ui-native");

test("same components on web and native", () => {
  assert.deepEqual(web.filter((c) => !native.includes(c) && !parity.webOnly.components.includes(c)), [], "web-only components not in parity.json");
  assert.deepEqual(native.filter((c) => !web.includes(c) && !parity.nativeOnly.components.includes(c)), [], "native-only components not in parity.json");
});

test("every deliberate difference has a reason", () => {
  for (const c of [...parity.webOnly.components, ...parity.nativeOnly.components]) assert.ok(parity.reasons[c], `no reason for ${c}`);
});

test("shared components export the same names", () => {
  const diffs = [];
  for (const c of web.filter((x) => native.includes(x))) {
    const w = exportsOf("packages/ui", c);
    const n = exportsOf("packages/ui-native", c);
    for (const e of w) if (!n.includes(e) && !parity.webOnly.exports.includes(e)) diffs.push(`${c}: ${e} only on web`);
    for (const e of n) if (!w.includes(e) && !parity.nativeOnly.exports.includes(e)) diffs.push(`${c}: ${e} only on native`);
  }
  assert.deepEqual(diffs, []);
});

test("Button variants and sizes match", () => {
  const keys = (p, c, group) => {
    const src = readFileSync(join(dir(p), `${c}.tsx`), "utf8");
    const block = new RegExp(`${group}: \\{([\\s\\S]*?)\\n\\s{6}\\}`).exec(src) ?? new RegExp(`${group}: \\{([^}]*)\\}`).exec(src);
    return [...block[1].matchAll(/^\s*"?([\w-]+)"?:/gm)].map((m) => m[1]).sort();
  };
  assert.deepEqual(keys("packages/ui", "button", "variant"), keys("packages/ui-native", "button", "variant"));
  assert.deepEqual(keys("packages/ui", "button", "size"), keys("packages/ui-native", "button", "size"));
});
