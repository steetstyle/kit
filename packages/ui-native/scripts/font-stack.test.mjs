import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveFontStack } from "../src/lib/font-stack.ts";

const serif = 'ui-serif, Georgia, Cambria, "Times New Roman", serif';

test("web keeps the whole CSS stack", () => {
  assert.equal(resolveFontStack(serif, [], "web"), serif);
});

test("iOS takes the first family the device has", () => {
  assert.equal(resolveFontStack(serif, [], "ios"), "Georgia");
  assert.equal(resolveFontStack('"JetBrains Mono", ui-monospace, monospace', [], "ios"), "Menlo");
  assert.equal(resolveFontStack('Inter, ui-sans-serif, system-ui', [], "ios"), undefined, "unloaded Inter → system font");
  assert.equal(resolveFontStack('Inter, ui-sans-serif', ["Inter"], "ios"), "Inter", "a loaded family is used");
});

test("Android maps generic families", () => {
  assert.equal(resolveFontStack(serif, [], "android"), "serif");
  assert.equal(resolveFontStack('"JetBrains Mono", ui-monospace', [], "android"), "monospace");
  assert.equal(resolveFontStack("Inter, sans-serif", [], "android"), undefined);
});
