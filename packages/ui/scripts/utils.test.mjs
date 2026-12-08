import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const tokens = JSON.parse(readFileSync(new URL("../../tokens/tokens/kit.tokens.json", import.meta.url), "utf8"));
const utils = readFileSync(new URL("../src/lib/utils.ts", import.meta.url), "utf8");
const list = (name) => JSON.parse(new RegExp(`${name} = (\\[[^\\]]*\\])`).exec(utils)[1]);

test("tailwind-merge knows every text style", () => {
  assert.deepEqual(list("TEXT_STYLES").sort(), Object.keys(tokens.typography).sort());
});

test("tailwind-merge knows every shadow", () => {
  assert.deepEqual(list("SHADOWS").sort(), Object.keys(tokens.roles.shadow).map((s) => s.replace(/^shadow-/, "")).sort());
});
