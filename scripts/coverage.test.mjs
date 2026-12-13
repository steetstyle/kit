// Every component must be shown: web components in a Storybook story, native components in a native example screen.
//
// 1. File level: each component file has at least one export used there, or an entry in coverage.json "exempt" with a reason.
// 2. Export level (ratchet): an export that is not used must be listed in coverage.json "uncovered". New gaps fail the test;
//    a listed export that is now used fails too, so the list can only shrink. Regenerate with:  node scripts/coverage.test.mjs --update
import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const walk = (d) => readdirSync(join(root, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

const SURFACES = {
  web: { pkg: "packages/ui", haystack: () => [...walk("apps/storybook/src"), ...walk("apps/storybook/.storybook"), ...walk("packages/examples/src/web/catalog")].filter((f) => f.endsWith(".tsx")).map(read).join("\n") },
  native: { pkg: "packages/ui-native", haystack: () => walk("packages/examples/src/native").filter((f) => f.endsWith(".tsx")).map(read).join("\n") },
};

const exportsOf = (pkg, file) => [...read(`${pkg}/src/components/${file}.tsx`).matchAll(/export (?:function|const) ([A-Z]\w*)/g)].map((m) => m[1]);

function measure() {
  const result = {};
  for (const [surface, { pkg, haystack }] of Object.entries(SURFACES)) {
    const hay = haystack();
    const used = (n) => new RegExp(`\\b${n}\\b`).test(hay);
    const files = readdirSync(join(root, pkg, "src/components")).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(".tsx", ""));
    result[surface] = {
      uncoveredFiles: files.filter((c) => !exportsOf(pkg, c).some(used)),
      uncoveredExports: files.flatMap((c) => exportsOf(pkg, c).filter((n) => !used(n)).map((n) => `${c}:${n}`)),
    };
  }
  return result;
}

const configPath = join(root, "coverage.json");
const measured = measure();

if (process.argv.includes("--update")) {
  const old = JSON.parse(readFileSync(configPath, "utf8"));
  writeFileSync(
    configPath,
    JSON.stringify({ ...old, uncovered: { web: measured.web.uncoveredExports, native: measured.native.uncoveredExports } }, null, 2) + "\n",
  );
  console.log("coverage.json updated");
  process.exit(0);
}

const config = JSON.parse(readFileSync(configPath, "utf8"));

for (const surface of Object.keys(SURFACES)) {
  const where = surface === "web" ? "a Storybook story" : "the native showcase";
  test(`${surface}: every component file is shown in ${where}`, () => {
    const exempt = Object.keys(config.exempt[surface]);
    assert.deepEqual(measured[surface].uncoveredFiles.filter((c) => !exempt.includes(c)), [], `component files with no story / showcase use (add one, or exempt with a reason)`);
    for (const [c, reason] of Object.entries(config.exempt[surface])) assert.ok(reason.length > 10, `exempt ${c} needs a reason`);
    assert.deepEqual(exempt.filter((c) => !measured[surface].uncoveredFiles.includes(c)), [], "exempt files that are now shown: remove them from coverage.json");
  });

  test(`${surface}: unused exports only shrink (ratchet)`, () => {
    const listed = new Set(config.uncovered[surface]);
    const now = new Set(measured[surface].uncoveredExports);
    assert.deepEqual([...now].filter((e) => !listed.has(e)), [], `new exports that no ${surface === "web" ? "story" : "showcase"} uses`);
    assert.deepEqual([...listed].filter((e) => !now.has(e)), [], "listed exports that are now used: run node scripts/coverage.test.mjs --update");
  });
}
