// Which components of a surface talk to its decision engine, and how they look right now. The decision flow view
// draws them at both ends of the graph: what the user edits or presses on the left, what changes on screen on the
// right. Found by reading the components' JSON (bindings, decide and emit calls), so it needs no help from the agent.
import { evaluate, isBinding, isCall, toBoolean, toText, type EvalContext } from "./functions.ts";
import type { Component, Surface } from "./types.ts";

/** Components that edit their `value` binding: the renderer writes what the user enters back to that path. */
export const INPUT_COMPONENTS: ReadonlySet<string> = new Set(["TextField", "CheckBox", "ChoicePicker", "Slider", "DateTimeInput", "Switch", "Select"]);

export interface ComponentLink {
  id: string;
  component: string;
  /** What a person calls it: its label or title, a Button's text, the field a Show draws. */
  label: string;
  /** Data paths the user edits through it. */
  writes: string[];
  /** Data paths it shows. */
  reads: string[];
  /** Inputs and decisions it reads with decide. */
  decides: string[];
  /** Events its action sends with emit, and the paths the event's data reads. */
  emits: { event: string; reads: string[] }[];
  /** Show: the child it draws when the condition holds, and the alternative. */
  child?: string;
  else?: string;
  /** KeyValue: the rows, with what each reads. */
  rows?: { label: string; decides: string[] }[];
}

const IDS = new Set(["id", "component", "children", "child", "else", "@catalogId"]);

interface Found {
  reads: string[];
  decides: string[];
  emits: { event: string; reads: string[] }[];
}

function scan(value: unknown, into: Found) {
  if (isBinding(value)) {
    into.reads.push(value["@path"]);
    return;
  }
  if (isCall(value)) {
    const args = value.args ?? {};
    if (value["@call"] === "decide" && typeof args.name === "string") into.decides.push(args.name);
    if (value["@call"] === "emit" && typeof args.event === "string") {
      const data: Found = { reads: [], decides: [], emits: [] };
      scan(args.data, data);
      into.emits.push({ event: args.event, reads: data.reads });
    }
    for (const v of Object.values(args)) scan(v, into);
    return;
  }
  if (Array.isArray(value)) for (const v of value) scan(v, into);
  else if (value && typeof value === "object") for (const v of Object.values(value)) scan(v, into);
}

const literal = (v: unknown) => (typeof v === "string" && v.trim() ? v : undefined);

function labelOf(c: Component | undefined, all: Map<string, Component>, depth = 0): string | undefined {
  if (!c || depth > 3) return undefined;
  const own = literal(c.label) ?? literal(c.title) ?? literal(c["@accessibility"]?.label) ?? literal(c.text);
  if (own) return own;
  if (typeof c.child === "string") return labelOf(all.get(c.child), all, depth + 1);
  return undefined;
}

/** No literal name: a KeyValue is named by its rows, anything else by its type and what it reads. */
function fallbackLabel(c: Component, decides: string[]): string {
  if (c.component === "KeyValue" && Array.isArray(c.items)) {
    const labels = (c.items as { label?: unknown }[]).map((it) => literal(it.label)).filter(Boolean);
    if (labels.length) return labels.join(", ");
  }
  return decides.length ? `${c.component} · ${decides[0]}` : c.component;
}

/** The components of a surface that read or write what the engine uses, in document order. */
export function surfaceLinks(surface: Surface): ComponentLink[] {
  const out: ComponentLink[] = [];
  for (const c of surface.components.values()) {
    if (c.component === "Decisions") continue;
    const found: Found = { reads: [], decides: [], emits: [] };
    const writes: string[] = [];
    for (const [k, v] of Object.entries(c)) {
      if (IDS.has(k)) continue;
      if (k === "value" && isBinding(v) && INPUT_COMPONENTS.has(c.component)) writes.push(v["@path"]);
      else scan(v, found);
    }
    if (!writes.length && !found.reads.length && !found.decides.length && !found.emits.length) continue;
    const link: ComponentLink = { id: c.id, component: c.component, label: labelOf(c, surface.components) ?? fallbackLabel(c, found.decides), writes, reads: [...new Set(found.reads)], decides: [...new Set(found.decides)], emits: found.emits };
    if (c.component === "Show") {
      if (typeof c.child === "string") link.child = c.child;
      if (typeof c.else === "string") link.else = c.else;
    }
    if (c.component === "KeyValue" && Array.isArray(c.items))
      link.rows = (c.items as { label?: unknown; value?: unknown }[]).map((it) => {
        const f: Found = { reads: [], decides: [], emits: [] };
        scan(it.value, f);
        return { label: literal(it.label) ?? "", decides: f.decides };
      });
    out.push(link);
  }
  return out;
}

/** How a linked component looks now, small enough to draw inside a flow node. */
export type ComponentState =
  | { kind: "slider"; value: number; ratio: number; min: number; max: number; step: number }
  | { kind: "toggle"; on: boolean }
  | { kind: "field"; text: string }
  | { kind: "button"; text: string }
  | { kind: "show"; visible: boolean; text: string }
  | { kind: "rows"; rows: { label: string; text: string; decided: boolean }[] }
  | { kind: "text"; text: string };

export function componentState(link: ComponentLink, surface: Surface, ctx: EvalContext): ComponentState {
  const c = surface.components.get(link.id)!;
  const ev = (v: unknown) => evaluate(v, ctx);
  switch (c.component) {
    case "Slider": {
      const value = Number(ev(c.value)) || 0;
      const min = Number(ev(c.min) ?? 0) || 0;
      const max = Number(ev(c.max) ?? 100) || 100;
      const steps = Number(ev(c.steps)) || 0;
      const step = steps > 0 && max > min ? (max - min) / steps : 1;
      return { kind: "slider", value, ratio: max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0, min, max, step };
    }
    case "Switch":
    case "CheckBox":
      return { kind: "toggle", on: toBoolean(ev(c.value)) };
    case "Button":
      return { kind: "button", text: link.label };
    case "Show":
      return { kind: "show", visible: toBoolean(ev(c.when)), text: labelOf(typeof c.child === "string" ? surface.components.get(c.child) : undefined, surface.components) ?? link.label };
    case "KeyValue":
      return {
        kind: "rows",
        rows: ((c.items as { label?: unknown; value?: unknown }[]) ?? []).map((it, i) => ({ label: toText(ev(it.label)), text: toText(ev(it.value)), decided: !!link.rows?.[i]?.decides.length })),
      };
    default:
      if (INPUT_COMPONENTS.has(c.component)) {
        const v = ev(c.value);
        const options = Array.isArray(c.options) ? (c.options as { label?: unknown; value?: unknown }[]) : [];
        const chosen = options.find((o) => o.value === v);
        return { kind: "field", text: chosen ? toText(ev(chosen.label)) : toText(v) };
      }
      return { kind: "text", text: toText(ev(c.text ?? c.value)) };
  }
}
