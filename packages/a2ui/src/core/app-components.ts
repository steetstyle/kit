// App components: an app's own A2UI components, described once like Kit's (kit-components.ts). The spec is all the
// processor and the agent need: describeKitCatalog() lists it, the processor checks what an agent sends against it
// (unknown types, required props, enum values, the naming prop), and the renderer draws it with the app's `render`
// (defineA2uiComponent in @kit/a2ui/web or /native). Register it once, on A2uiProvider, and all of that follows.
import type { Component } from "./types.ts";
import type { ComponentExample, PropSpec } from "./kit-components.ts";

export type { ComponentExample, PropSpec };

export interface AppComponentSpec {
  /** PascalCase, as the agent writes it in "component". */
  name: string;
  description: string;
  props: Record<string, PropSpec>;
  /** What a screen reader gets, and what the agent must give for it. */
  a11y: string;
  /** The prop that names it for screen readers; missing (and no @accessibility.label) goes back to the agent. */
  named?: { prop: string; why: string };
  /** Shown to the agent in the catalog text, and checked by the tests. */
  example?: ComponentExample;
}

const PROP_TYPES = new Set(["string", "number", "boolean", "enum", "child", "children", "action", "array", "object", "trigger"]);
/** Keys every component may carry, besides its own props. */
const COMMON = new Set(["id", "component", "weight", "@accessibility", "@checks"]);

/** Problems with a spec itself; defineA2uiComponent throws on them, so a broken spec never reaches an agent. */
export function checkAppComponentSpec(spec: AppComponentSpec): string[] {
  const out: string[] = [];
  const at = `App component "${spec.name}"`;
  if (!/^[A-Z][A-Za-z0-9]*$/.test(spec.name ?? "")) out.push(`${at}: the name must be PascalCase, such as OrderStatus.`);
  if (!spec.description?.trim()) out.push(`${at} needs a description (the agent reads it).`);
  if (!spec.a11y?.trim()) out.push(`${at} needs a11y: what a screen reader gets.`);
  for (const [key, p] of Object.entries(spec.props ?? {})) {
    if (COMMON.has(key)) out.push(`${at}: "${key}" is a common key, not a prop.`);
    if (!PROP_TYPES.has(p.type)) out.push(`${at}: prop "${key}" has an unknown type "${p.type}".`);
    if (p.type === "enum" && !p.values?.length) out.push(`${at}: enum prop "${key}" needs values.`);
    if (!p.description?.trim()) out.push(`${at}: prop "${key}" needs a description.`);
  }
  if (spec.named && !(spec.named.prop in (spec.props ?? {}))) out.push(`${at}: named.prop "${spec.named.prop}" is not one of its props.`);
  if (spec.example && !spec.example.components.some((c) => c.id === "root")) out.push(`${at}: the example needs a component with id "root".`);
  return out;
}

const isDynamic = (v: unknown) => !!v && typeof v === "object" && ("@path" in (v as object) || "@call" in (v as object));
const empty = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");

/** Problems with one component an agent sent, against its app spec: unknown or missing props, wrong enum values. */
export function checkAppComponent(c: Component, spec: AppComponentSpec): string[] {
  const out: string[] = [];
  for (const key of Object.keys(c)) if (!COMMON.has(key) && !(key in spec.props)) out.push(`${c.component} "${c.id}" has no prop "${key}". Props: ${Object.keys(spec.props).join(", ") || "none"}.`);
  for (const [key, p] of Object.entries(spec.props)) {
    const v = c[key];
    if (empty(v)) {
      if (p.required) out.push(`${c.component} "${c.id}" needs "${key}".`);
      continue;
    }
    if (p.type === "enum" && !isDynamic(v) && !p.values!.includes(String(v))) out.push(`${c.component} "${c.id}": "${key}" must be one of ${p.values!.join(", ")}.`);
  }
  return out;
}

/** The app's components as prompt text, like the Kit components: props (* required), accessibility, an example. */
export function describeAppComponents(components: Record<string, AppComponentSpec>): string {
  return Object.values(components)
    .map((spec) => {
      const props = Object.entries(spec.props)
        .map(([k, p]) => `${k}${p.required ? "*" : ""}${p.values ? `(${p.values.join("|")})` : ""}`)
        .join(", ");
      const line = `- ${spec.name}: ${spec.description} Props: ${props || "none"}. A11y: ${spec.a11y}`;
      return spec.example ? `${line}\n  ${JSON.stringify(spec.example.components)}` : line;
    })
    .join("\n");
}
