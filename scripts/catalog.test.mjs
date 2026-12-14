// Storybook follows the shared catalog (packages/examples/src/shared/catalog.ts): every component has a story file
// that exports Overview first, then one story per case in catalog order. Native cases are checked by TypeScript
// (NativeCases) and rendered by the Expo catalog, so web and native show the same cases under the same names.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { CATALOG, caseNames } from "../packages/examples/src/shared/catalog.ts";

const root = new URL("..", import.meta.url).pathname;
const storiesDir = join(root, "apps/storybook/src/stories");
const files = readdirSync(storiesDir, { recursive: true }).filter((f) => f.endsWith(".stories.tsx"));
const byId = new Map();
for (const f of files) {
  const src = readFileSync(join(storiesDir, f), "utf8");
  const id = /overview\("([\w-]+)"/.exec(src)?.[1];
  if (id) byId.set(id, { file: f, src });
}

test("every catalog component has a story file", () => {
  assert.deepEqual(Object.keys(CATALOG).filter((id) => !byId.has(id)), []);
});

test("story files export Overview, then the catalog cases in order", () => {
  for (const [id, { file, src }] of byId) {
    const exported = [...src.matchAll(/^export const (\w+)/gm)].map((m) => m[1]);
    assert.deepEqual(exported, ["Overview", ...caseNames(id, "web")], file);
    for (const m of src.matchAll(/story\("([\w-]+)", "(\w+)"/g)) assert.equal(m[1], id, `${file}: ${m[2]} names another component`);
  }
});

test("titles follow the group", () => {
  for (const [id, { file, src }] of byId) {
    const { group, title } = CATALOG[id];
    const expected = group === "Primitives" ? `Primitives/${title}` : `Components/${group}/${title}`;
    assert.ok(src.includes(`title: "${expected}"`), `${file}: title should be "${expected}"`);
  }
});

test("case names are short", () => {
  for (const id of Object.keys(CATALOG)) for (const c of caseNames(id, "web")) assert.ok(c.length <= 16 && !/\s/.test(c), `${id}: "${c}"`);
});

test("screen story files export Overview, then the screen's cases in order", async () => {
  const { SCREENS } = await import("../packages/examples/src/shared/screens.ts");
  for (const [id, { title, cases }] of Object.entries(SCREENS)) {
    const file = files.find((f) => f === join("screens", `${id}.stories.tsx`));
    assert.ok(file, `${id}: no screens/${id}.stories.tsx`);
    const src = readFileSync(join(storiesDir, file), "utf8");
    assert.ok(src.includes(`title: "Screens/${title}"`), `${file}: title should be "Screens/${title}"`);
    const exported = [...src.matchAll(/^export const (\w+)/gm)].map((m) => m[1]);
    assert.deepEqual(exported, ["Overview", ...cases], file);
    for (const c of cases) assert.ok(c.length <= 16 && !/\s/.test(c), `${id}: "${c}"`);
  }
});
