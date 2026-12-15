import assert from "node:assert/strict";
import { test } from "node:test";
import { checkAppComponentSpec, type AppComponentSpec } from "./app-components.ts";
import { describeKitCatalog, kitCatalogJson } from "./kit-catalog.ts";
import { MessageProcessor } from "./processor.ts";
import type { Component, RendererMessage } from "./types.ts";

const ORDER_STATUS: AppComponentSpec = {
  name: "OrderStatus",
  description: "One order's delivery step.",
  props: {
    order: { type: "string", required: true, dynamic: true, description: "Order number." },
    status: { type: "enum", values: ["hazırlanıyor", "kargoda", "teslim edildi"], required: true, description: "Where it is." },
    eta: { type: "string", dynamic: true, description: "When it arrives." },
  },
  a11y: "Read as one line: order, status, arrival.",
  named: { prop: "order", why: "(the order number names it)" },
  example: { components: [{ id: "root", component: "OrderStatus", order: "1042", status: "kargoda" }] },
};

function run(components: Component[], appComponents?: Record<string, AppComponentSpec>) {
  const sent: RendererMessage[] = [];
  const p = new MessageProcessor({ onMessage: (m) => sent.push(m), appComponents });
  p.process({ version: "1.0", createSurface: { surfaceId: "s", catalogId: "urn:kit:a2ui:catalog:v1", components } });
  return sent.flatMap((m) => ("error" in m ? [m.error.message] : []));
}

test("a registered app component is known, checked and drawn like Kit's", () => {
  const own = { OrderStatus: ORDER_STATUS };
  assert.deepEqual(run([{ id: "root", component: "OrderStatus", order: "1042", status: "kargoda", eta: "Yarın" }], own), []);
  // Required props, enum values and unknown props go back to the agent.
  const errors = run([{ id: "root", component: "OrderStatus", status: "uçuyor", colour: "red" }], own);
  assert.ok(errors.some((e) => /has no prop "colour"/.test(e)), errors.join("\n"));
  assert.ok(errors.some((e) => /needs "order"/.test(e)));
  assert.ok(errors.some((e) => /"status" must be one of hazırlanıyor, kargoda, teslim edildi/.test(e)));
  // A binding is not judged as a literal.
  assert.deepEqual(run([{ id: "root", component: "OrderStatus", order: { "@path": "/o" }, status: { "@path": "/s" } }], own), []);
});

test("its naming prop is an accessibility rule, as for Kit components", () => {
  const errors = run([{ id: "root", component: "OrderStatus", order: "", status: "kargoda", "@accessibility": undefined }], { OrderStatus: ORDER_STATUS });
  assert.ok(errors.some((e) => /^Accessibility: OrderStatus "root" needs "order"/.test(e)), errors.join("\n"));
});

test("an unknown component goes back to the agent, naming what this app has", () => {
  assert.match(run([{ id: "root", component: "OrderStatus", order: "1042", status: "kargoda" }]).join(), /Unknown component "OrderStatus"/);
  assert.match(run([{ id: "root", component: "Gauge" }], { OrderStatus: ORDER_STATUS }).join(), /this app's components: OrderStatus/);
  // Basic-catalog components Kit does not describe are still known.
  assert.deepEqual(run([{ id: "root", component: "Video", url: "https://example.com/v.mp4" }]), []);
});

test("the agent reads the app's components in the catalog text and JSON", () => {
  const text = describeKitCatalog({ appComponents: { OrderStatus: ORDER_STATUS }, patterns: false });
  assert.match(text, /App components/);
  assert.match(text, /- OrderStatus: One order's delivery step\. Props: order\*, status\*\(hazırlanıyor\|kargoda\|teslim edildi\), eta\./);
  assert.match(text, /"component":"OrderStatus"/);
  assert.doesNotMatch(describeKitCatalog({ patterns: false }), /App components/);
  assert.equal(kitCatalogJson({ appComponents: { OrderStatus: ORDER_STATUS } }).appComponents.OrderStatus.name, "OrderStatus");
});

test("a broken spec is refused before an agent sees it", () => {
  assert.deepEqual(checkAppComponentSpec(ORDER_STATUS), []);
  const problems = checkAppComponentSpec({ ...ORDER_STATUS, name: "order-status", description: "", named: { prop: "title", why: "" }, props: { id: { type: "string", description: "x" }, tone: { type: "enum", description: "" } } });
  assert.equal(problems.length, 6, problems.join("\n"));
});

test("an app component's example is valid and accessible", () => {
  assert.deepEqual(run(ORDER_STATUS.example!.components, { OrderStatus: ORDER_STATUS }), []);
});
