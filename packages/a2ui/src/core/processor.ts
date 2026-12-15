// Keeps A2UI surfaces (components + data model) from agent messages, and builds the messages the renderer sends back.
import type { DecisionEngine } from "@kit/decisions";
import { createSurfaceEngine, decisionsLink, DECISION_AGENT_FUNCTIONS } from "./decisions.ts";
import { evaluate, ExpressionError, isCall, toBoolean, toText, type EvalContext } from "./functions.ts";
import type { AppFunction } from "./app-functions.ts";
import { checkAppComponent, type AppComponentSpec } from "./app-components.ts";
import { checkAccessibility, KIT_CATALOG_ID } from "./kit-catalog.ts";
import { KIT_COMPONENTS } from "./kit-components.ts";
import { getAt, resolvePath, setAt } from "./pointer.ts";
import {
  BASIC_CATALOG_ID,
  LEGACY_BASIC_CATALOG_IDS,
  type Action,
  type Component,
  type RendererMessage,
  type Scope,
  type Surface,
} from "./types.ts";

const VERSIONS = ["1.0", "v0.9", "v0.9.1"];
/** Basic-catalog components the Kit catalog does not describe (drawn by both renderers). */
const BASIC_ONLY = new Set(["Video", "AudioPlayer"]);
const ROOT: Scope = { base: "/" };

export interface ProcessorOptions {
  /** BCP 47 tag for formatNumber / formatDate / pluralize. */
  locale?: string;
  /** Receives every action and error the renderer sends to the agent. */
  onMessage?: (message: RendererMessage) => void;
  /** Opens a URL for the openUrl function (window.open on web, Linking.openURL on native). */
  openUrl?: (url: string) => void;
  /** The app's functions (createAppFunctions): what an agent may make the app do with Buttons and AppCall components. */
  appFunctions?: Record<string, AppFunction>;
  /** The app's own components (A2uiProvider passes the ones registered there): known to the checks and the catalog text. */
  appComponents?: Record<string, AppComponentSpec>;
  /** Catalog ids this renderer can draw; defaults to the basic catalog (v1.0 and v0.9.1 ids) and the Kit catalog. */
  catalogs?: string[];
  /** Clock for action timestamps; tests pass a fixed one. */
  now?: () => Date;
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** v0.9.1 → v1.0: {path} → {"@path"}, {call,args} → {"@call",args}, checks / accessibility → @checks / @accessibility. */
export function upgradeV091(value: unknown, key?: string): unknown {
  if (Array.isArray(value)) return value.map((v) => upgradeV091(v));
  if (!isObj(value)) return value;
  const keys = Object.keys(value);
  if (key !== "children" && keys.length === 1 && typeof value.path === "string") return { "@path": value.path };
  if (typeof value.call === "string") return { "@call": value.call, args: upgradeV091(value.args ?? {}) };
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    const nk = k === "checks" ? "@checks" : k === "accessibility" ? "@accessibility" : k;
    out[nk] = upgradeV091(v, k);
  }
  return out;
}

export class MessageProcessor {
  surfaces = new Map<string, Surface>();
  options: ProcessorOptions;
  private listeners = new Set<() => void>();
  private deleted = new Set<string>();
  private ranCalls = new Set<string>();
  private revision = 0;
  private engines = new Map<string, DecisionEngine>();
  /** Decisions component graphs already applied ("surface/id" → JSON), so a resent identical graph is not reapplied. */
  private graphs = new Map<string, string>();

  constructor(options: ProcessorOptions = {}) {
    this.options = options;
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Changes on every update of any surface. */
  getRevision = () => this.revision;

  getSurface(id: string): Surface | undefined {
    return this.surfaces.get(id);
  }

  private changed(surface?: Surface) {
    if (surface) surface.revision++;
    this.revision++;
    for (const l of this.listeners) l();
  }

  private send(message: RendererMessage) {
    this.options.onMessage?.(message);
  }

  private error(version: string, code: string, message: string, surfaceId?: string, path?: string) {
    this.send({ version: version === "1.0" ? "1.0" : "v0.9.1", error: { code, message, ...(surfaceId ? { surfaceId } : {}), ...(path ? { path } : {}) } });
  }

  /** Accepts one message, an array, a JSON string or JSON Lines (one message per line), as agents stream them. */
  process(input: unknown): void {
    if (typeof input === "string") {
      const text = input.trim();
      if (!text) return;
      if (text.startsWith("[")) return this.process(JSON.parse(text));
      for (const line of text.split(/\r?\n/)) if (line.trim()) this.process(JSON.parse(line));
      return;
    }
    if (Array.isArray(input)) {
      for (const m of input) this.process(m);
      return;
    }
    if (!isObj(input)) return;
    const version = String(input.version ?? "");
    if (!VERSIONS.includes(version)) {
      this.error("1.0", "VALIDATION_FAILED", `Unsupported A2UI version "${version}".`, undefined, "/version");
      return;
    }
    const msg = (version === "1.0" ? input : upgradeV091(input)) as Record<string, Record<string, unknown>>;
    if (msg.createSurface) this.createSurface(msg.createSurface, version);
    else if (msg.updateComponents) this.updateComponents(msg.updateComponents, version);
    else if (msg.updateDataModel) this.updateDataModel(msg.updateDataModel, version, version !== "1.0" && !("value" in (input.updateDataModel as object)));
    else if (msg.deleteSurface) this.deleteSurface(String(msg.deleteSurface.surfaceId));
    else if (msg.callRendererFunction) this.callRendererFunction(msg.callRendererFunction, version);
  }

  private createSurface(m: Record<string, unknown>, version: string) {
    const id = String(m.surfaceId ?? "");
    if (!id) return this.error(version, "VALIDATION_FAILED", "createSurface needs a surfaceId.", undefined, "/createSurface/surfaceId");
    if (this.surfaces.has(id) || this.deleted.has(id)) return this.error(version, "INTEGRITY_ERROR", `Surface "${id}" already exists.`, id);
    const catalogId = String(m.catalogId ?? BASIC_CATALOG_ID);
    const supported = this.options.catalogs ?? [BASIC_CATALOG_ID, ...LEGACY_BASIC_CATALOG_IDS, KIT_CATALOG_ID];
    if (!supported.includes(catalogId)) return this.error(version, "VALIDATION_FAILED", `Catalog "${catalogId}" is not supported by this renderer.`, id, "/createSurface/catalogId");
    const surface: Surface = { id, catalogId, components: new Map(), data: {}, sendDataModel: Boolean(m.sendDataModel), version, revision: 0 };
    this.surfaces.set(id, surface);
    // The data model is applied before the components (spec).
    if (isObj(m.dataModel)) surface.data = m.dataModel as Record<string, unknown>;
    if (Array.isArray(m.components)) this.putComponents(surface, m.components as Component[], version, "/createSurface/components");
    this.changed(surface);
  }

  private updateComponents(m: Record<string, unknown>, version: string) {
    const surface = this.surfaces.get(String(m.surfaceId));
    if (!surface) return this.error(version, "INTEGRITY_ERROR", `updateComponents for unknown surface "${m.surfaceId}".`, String(m.surfaceId));
    this.putComponents(surface, (m.components as Component[]) ?? [], version, "/updateComponents/components");
    this.changed(surface);
  }

  private putComponents(surface: Surface, components: Component[], version: string, at: string) {
    for (const c of components) {
      if (!c || typeof c.id !== "string" || typeof c.component !== "string") {
        this.error(version, "VALIDATION_FAILED", "A component needs an id and a component type.", surface.id, "/updateComponents/components");
        continue;
      }
      if (c.id === "Surface") {
        this.error(version, "VALIDATION_FAILED", 'A component cannot be named "Surface".', surface.id, "/updateComponents/components");
        continue;
      }
      surface.components.set(c.id, c);
    }
    // Problems are reported, not blocking: the component is drawn (or a placeholder is) and the agent can send a fix.
    const own = this.options.appComponents ?? {};
    components.forEach((c, i) => {
      if (!c || typeof c.id !== "string" || typeof c.component !== "string") return;
      const app = own[c.component];
      if (!app && !KIT_COMPONENTS[c.component] && !BASIC_ONLY.has(c.component)) {
        const names = Object.keys(own);
        this.error(version, "VALIDATION_FAILED", `Unknown component "${c.component}" ("${c.id}"). Use the Kit catalog${names.length ? ` or this app's components: ${names.join(", ")}` : ""}.`, surface.id, `${at}/${i}`);
        return;
      }
      if (app) for (const problem of checkAppComponent(c, app)) this.error(version, "VALIDATION_FAILED", problem, surface.id, `${at}/${i}`);
      for (const problem of checkAccessibility(c, (id) => surface.components.get(id), own)) this.error(version, "VALIDATION_FAILED", `Accessibility: ${problem}`, surface.id, `${at}/${i}`);
      if (c.component === "Decisions") this.applyGraph(surface, c, version, `${at}/${i}`);
    });
    this.runAppCalls(surface, components, version, at);
  }

  private updateDataModel(m: Record<string, unknown>, version: string, removeLegacy: boolean) {
    const surface = this.surfaces.get(String(m.surfaceId));
    if (!surface) return this.error(version, "INTEGRITY_ERROR", `updateDataModel for unknown surface "${m.surfaceId}".`, String(m.surfaceId));
    const path = typeof m.path === "string" ? m.path : "/";
    // v1.0: value null removes the key; v0.9.1: an omitted value does.
    const value = m.value === null || removeLegacy ? undefined : m.value;
    surface.data = path === "/" || path === "" ? ((value ?? {}) as Record<string, unknown>) : setAt(surface.data, path, value);
    this.engines.get(surface.id)?.dataChanged([path === "" ? "/" : path], { actor: "agent" });
    this.changed(surface);
  }

  private deleteSurface(id: string) {
    if (!this.surfaces.delete(id)) return;
    this.deleted.add(id);
    this.engines.get(id)?.dispose();
    this.engines.delete(id);
    this.changed();
  }

  context(surface: Surface, scope: Scope = ROOT, userActivation = false, appCall = false): EvalContext {
    const engine = this.engines.get(surface.id);
    return { data: surface.data, scope, locale: this.options.locale, userActivation, appCall, openUrl: this.options.openUrl, appFunctions: this.options.appFunctions, decisions: engine && decisionsLink(engine) };
  }

  /** The surface's decision engine, when it has one (a Decisions component, or the agent's decisionsPatch). */
  decisions(surfaceId: string): DecisionEngine | undefined {
    return this.engines.get(surfaceId);
  }

  private engineFor(surface: Surface): DecisionEngine {
    let engine = this.engines.get(surface.id);
    if (!engine) {
      engine = createSurfaceEngine({
        surface: () => this.surfaces.get(surface.id),
        locale: this.options.locale,
        now: () => (this.options.now ?? (() => new Date()))().getTime(),
        appFunction: (name) => this.options.appFunctions?.[name],
        toAgent: (name, context) =>
          this.send({
            version: surface.version === "1.0" ? "1.0" : "v0.9.1",
            action: { name, surfaceId: surface.id, sourceComponentId: "decisions", timestamp: (this.options.now ?? (() => new Date()))().toISOString(), context },
          }),
        changed: () => {
          const live = this.surfaces.get(surface.id);
          if (live) this.changed(live);
        },
      });
      this.engines.set(surface.id, engine);
    }
    return engine;
  }

  /** A Decisions component: its graph becomes the module named after its id. Problems go back to the agent. */
  private applyGraph(surface: Surface, c: Component, version: string, at: string) {
    const graph = c.graph;
    if (!graph || typeof graph !== "object" || Array.isArray(graph)) return this.error(version, "VALIDATION_FAILED", `Decisions "${c.id}" needs a "graph" object.`, surface.id, `${at}/graph`);
    const key = `${surface.id}/${c.id}`;
    const json = JSON.stringify(graph);
    if (this.graphs.get(key) === json) return;
    const result = this.engineFor(surface).apply([{ op: "define", module: c.id, graph }], { actor: "agent" });
    if (result.ok) {
      this.graphs.set(key, json);
      return;
    }
    const lines = [...(result.problems ?? []).map((p) => `${p.path}: ${p.message}`), ...(result.failures ?? []).map((f) => `test ${f.test}: ${f.name} should be ${JSON.stringify(f.expected)}, is ${JSON.stringify(f.actual)}`)];
    this.error(version, "VALIDATION_FAILED", `Decisions "${c.id}" was not applied (the previous graph stays): ${lines.join("; ")}`, surface.id, `${at}/graph`);
  }

  /** The agent calls a renderer function (A2UI v1.0); the answer is always sent, with a value or an error. */
  private callRendererFunction(m: Record<string, unknown>, version: string) {
    const id = typeof m.functionCallId === "string" ? m.functionCallId : "";
    if (!id) return this.error(version, "VALIDATION_FAILED", "callRendererFunction needs a functionCallId.", undefined, "/callRendererFunction/functionCallId");
    const reply = (body: { value: unknown } | { error: { code: string; message: string } }) =>
      this.send({ version: version === "1.0" ? "1.0" : "v0.9.1", rendererFunctionResponse: { functionCallId: id, ...body } });
    const fail = (code: string, message: string) => reply({ error: { code, message } });
    const call = m.callFunction as Record<string, unknown> | undefined;
    if (!isCall(call)) return fail("INVALID_FUNCTION_CALL", 'callFunction is {"@call": name, "catalogId": …, "args": {…}}.');
    if ((call as Record<string, unknown>).catalogId !== KIT_CATALOG_ID) return fail("INVALID_FUNCTION_CALL", `catalogId must be "${KIT_CATALOG_ID}" for this renderer's functions.`);
    const name = call["@call"];
    const fn = DECISION_AGENT_FUNCTIONS[name];
    if (!fn) return fail("UNKNOWN_FUNCTION", `"${name}" is not a function the agent may call here. Agent functions: ${Object.keys(DECISION_AGENT_FUNCTIONS).join(", ")}.`);
    const surface = this.surfaces.get(String(m.surfaceId ?? ""));
    if (!surface) return fail("INVALID_FUNCTION_CALL", `${name} needs the surfaceId of an existing surface.`);
    try {
      const value = fn.run(this.engineFor(surface), (call.args ?? {}) as Record<string, unknown>);
      reply({ value: JSON.parse(JSON.stringify(value ?? null)) });
    } catch (e) {
      fail(e instanceof ExpressionError ? e.code : "EXECUTION_ERROR", (e as Error).message);
    }
  }

  /** Replaces the app's functions (a host whose implementations change after the processor was made). */
  setAppFunctions(functions: Record<string, AppFunction> | undefined) {
    this.options.appFunctions = functions;
  }

  /** The app's functions, for describeKitCatalog({ appFunctions }). */
  getAppFunctions(): Record<string, AppFunction> {
    return this.options.appFunctions ?? {};
  }

  /** Replaces the app's components (A2uiProvider keeps them current). */
  setAppComponents(components: Record<string, AppComponentSpec> | undefined) {
    this.options.appComponents = components;
  }

  /** The app's components, for describeKitCatalog({ appComponents }). */
  getAppComponents(): Record<string, AppComponentSpec> {
    return this.options.appComponents ?? {};
  }

  /** Runs each AppCall once per id and content, after the components of a message are in place. */
  private runAppCalls(surface: Surface, components: Component[], version: string, at: string) {
    components.forEach((c, i) => {
      if (!c || c.component !== "AppCall") return;
      const key = `${surface.id}/${c.id}/${JSON.stringify(c.call)}`;
      if (this.ranCalls.has(key)) return;
      this.ranCalls.add(key);
      if (!isCall(c.call)) return this.error(version, "VALIDATION_FAILED", `AppCall "${c.id}" needs "call": {"@call": name, "args": {…}}.`, surface.id, `${at}/${i}`);
      // Right after this message, not during it: hosts often process messages while React renders, and an app
      // function that sets state must not run inside a render.
      void Promise.resolve().then(() => {
        if (this.surfaces.get(surface.id) !== surface) return; // deleted meanwhile
        try {
          evaluate(c.call, this.context(surface, ROOT, false, true));
        } catch (e) {
          this.error(version, e instanceof ExpressionError ? e.code : "EXECUTION_ERROR", `AppCall "${c.id}": ${(e as Error).message}`, surface.id, `${at}/${i}`);
        }
      });
    });
  }

  /** Resolves a dynamic property; expression errors are reported to the agent and resolve to undefined. */
  evaluate(surfaceId: string, value: unknown, scope: Scope = ROOT): unknown {
    const surface = this.surfaces.get(surfaceId);
    if (!surface) return undefined;
    try {
      return evaluate(value, this.context(surface, scope));
    } catch (e) {
      this.error(surface.version, e instanceof ExpressionError ? e.code : "EXPRESSION_ERROR", (e as Error).message, surfaceId);
      return undefined;
    }
  }

  /** Two-way binding: an input writes the user's value into the local data model (nothing is sent yet). */
  write(surfaceId: string, binding: unknown, value: unknown, scope: Scope = ROOT): void {
    const surface = this.surfaces.get(surfaceId);
    if (!surface || !isObj(binding) || typeof binding["@path"] !== "string") return;
    const path = resolvePath(binding["@path"], scope.base);
    surface.data = setAt(surface.data, path, value);
    this.engines.get(surface.id)?.dataChanged([path], { actor: "user" });
    this.changed(surface);
  }

  /** The messages of the failing @checks of a component (empty when it is valid). */
  failedChecks(surfaceId: string, component: Component, scope: Scope = ROOT): string[] {
    const out: string[] = [];
    for (const rule of component["@checks"] ?? []) {
      if (!toBoolean(this.evaluate(surfaceId, rule.condition, scope))) out.push(rule.message ?? "Invalid value.");
    }
    return out;
  }

  /** Runs a Button's action: resolves the event context and sends it, or runs the function call (openUrl). */
  dispatch(surfaceId: string, sourceComponentId: string, action: Action, scope: Scope = ROOT): void {
    const surface = this.surfaces.get(surfaceId);
    if (!surface) return;
    try {
      if (action.functionCall) {
        evaluate(action.functionCall, this.context(surface, scope, true));
        return;
      }
      if (!action.event) return;
      const ctx = this.context(surface, scope, true);
      const context = (evaluate(action.event.context ?? {}, ctx) ?? {}) as Record<string, unknown>;
      const userMessage = action.userMessage === undefined ? undefined : toText(evaluate(action.userMessage, ctx));
      const now = (this.options.now ?? (() => new Date()))().toISOString();
      this.send({
        version: surface.version === "1.0" ? "1.0" : "v0.9.1",
        action: { name: action.event.name, surfaceId, sourceComponentId, timestamp: now, context, ...(userMessage !== undefined && surface.version === "1.0" ? { userMessage } : {}) },
      });
    } catch (e) {
      this.error(surface.version, e instanceof ExpressionError ? e.code : "EXECUTION_ERROR", (e as Error).message, surfaceId);
    }
  }

  /** Data models of the surfaces created with sendDataModel, for the transport metadata of the next request. */
  clientDataModel(): { version: string; surfaces: Record<string, unknown> } | undefined {
    const surfaces = Object.fromEntries([...this.surfaces.values()].filter((s) => s.sendDataModel).map((s) => [s.id, s.data]));
    return Object.keys(surfaces).length ? { version: "1.0", surfaces } : undefined;
  }

  /** Items of a template child list: one scope per array element at `path`. */
  templateScopes(surfaceId: string, path: string, scope: Scope = ROOT): Scope[] {
    const surface = this.surfaces.get(surfaceId);
    if (!surface) return [];
    const base = resolvePath(path, scope.base);
    const list = getAt(surface.data, base);
    if (Array.isArray(list)) return list.map((_, i) => ({ base: `${base}/${i}`, index: i }));
    if (isObj(list)) return Object.keys(list).map((k, i) => ({ base: `${base}/${k.replace(/~/g, "~0").replace(/\//g, "~1")}`, index: i }));
    return [];
  }
}
