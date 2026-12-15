// A2uiProvider: one place where an app plugs into A2UI. It holds
// - Kit's built-in app functions, implemented by the platform (web or native) with Kit itself,
// - the app's own functions and overrides (the `functions` prop, or useA2uiFunctions() in any component while it is mounted),
// - the app's own components (the `components` prop, made with defineA2uiComponent),
// and keeps every processor made with useA2uiProcessor() / connect() current with them. The surfaces draw the app's
// components, the processor checks them, and useA2uiCatalogText() tells the agent about exactly this set.
import * as React from "react";
import { checkAppComponentSpec, type AppComponentSpec } from "../core/app-components.ts";
import { createAppFunctions, type AppFunction, type AppFunctionInput } from "../core/app-functions.ts";
import { describeKitCatalog, kitCatalogJson } from "../core/kit-catalog.ts";
import { MessageProcessor, type ProcessorOptions } from "../core/processor.ts";
import type { Catalog, NodeProps } from "./surface.tsx";

/** An app component: its spec (what the agent and the checks see) and how this platform draws it. */
export interface A2uiComponent extends AppComponentSpec {
  render: React.ComponentType<NodeProps>;
}

/** Checks the spec (throws on a broken one, so it never reaches an agent) and returns the component to register. */
export function defineA2uiComponent(component: A2uiComponent): A2uiComponent {
  const problems = checkAppComponentSpec(component);
  if (problems.length) throw new Error(problems.join("\n"));
  return component;
}

/** Ways to reach the app that Kit cannot know: the router. Everything else is built in. */
export interface A2uiConnections {
  /** Opens an app path (navigate). Web default: the browser goes there. Native: give it (router.push). */
  navigate?: (to: string) => void;
  /** Goes one page back (goBack). Web default: history.back(). Native: give it (router.back). */
  goBack?: () => void;
}

/** What a platform brings: implementations of Kit's functions it can run here, the URL opener, and what it draws. */
export interface A2uiBuiltins {
  runs: Record<string, AppFunction["run"]>;
  openUrl?: (url: string) => void;
  /** Drawn next to the app (native toasts, a live region). */
  overlay?: React.ReactNode;
}

export interface A2uiProviderProps extends A2uiConnections {
  children: React.ReactNode;
  /** The app's own components (defineA2uiComponent). A name already in Kit replaces Kit's. */
  components?: readonly A2uiComponent[];
  /** The app's own functions, and changes to Kit's (a different `run`, or `when: "immediate"`). `undefined` removes one. */
  functions?: Record<string, AppFunctionInput | undefined>;
}

interface Registry {
  functions: Record<string, AppFunction>;
  components: Record<string, AppComponentSpec>;
  renderers: Catalog;
  /** Gives a processor the current functions and components, and keeps them current until the returned cleanup. */
  connect: (processor: MessageProcessor) => () => void;
  register: (key: symbol, functions: Record<string, AppFunctionInput | undefined> | undefined) => void;
}

const A2uiContext = React.createContext<Registry | null>(null);

/** The renderers of the app's components, for A2uiSurface. */
export function useA2uiRenderers(): Catalog | undefined {
  return React.useContext(A2uiContext)?.renderers;
}

function useRegistry(hook: string): Registry {
  const ctx = React.useContext(A2uiContext);
  if (!ctx) throw new Error(`${hook} must be used inside <A2uiProvider>.`);
  return ctx;
}

/** The app's functions and components right now, and connect() for processors you make yourself. */
export function useA2ui() {
  const { functions, components, connect } = useRegistry("useA2ui");
  return { functions, components, connect };
}

/** A processor that always has this app's functions and components. Options are read once. */
export function useA2uiProcessor(options: Omit<ProcessorOptions, "appFunctions" | "appComponents"> = {}): MessageProcessor {
  const { connect } = useRegistry("useA2uiProcessor");
  const [processor] = React.useState(() => new MessageProcessor(options));
  // Given the functions during render, so messages processed in the same render find them; the effect keeps it
  // connected (and connects again after a Strict Mode remount).
  React.useMemo(() => connect(processor), [connect, processor]);
  React.useEffect(() => connect(processor), [connect, processor]);
  return processor;
}

/**
 * Adds functions while the calling component is mounted: the chat screen registers prefillChat, the cart its
 * addToCart. Same input as createAppFunctions; it wins over the provider's and Kit's. The object may change
 * every render; only the names and specs decide when the agent's list changes.
 */
export function useA2uiFunctions(functions: Record<string, AppFunctionInput | undefined>) {
  const { register } = useRegistry("useA2uiFunctions");
  const [key] = React.useState(() => Symbol("a2ui-functions"));
  const latest = React.useRef(functions);
  latest.current = functions;
  const shape = specShape(functions);
  React.useEffect(() => {
    register(key, wrapRuns(latest));
    return () => register(key, undefined);
  }, [register, key, shape]);
}

/** The catalog for the agent's prompt, with exactly this app's components and the functions that work here. */
export function useA2uiCatalogText(options: { patterns?: boolean } = {}): string {
  const { functions, components } = useRegistry("useA2uiCatalogText");
  return React.useMemo(() => describeKitCatalog({ ...options, appFunctions: functions, appComponents: components }), [functions, components, options.patterns]);
}

/** The catalog as JSON (tool schemas), with this app's components and functions. */
export function useA2uiCatalogJson() {
  const { functions, components } = useRegistry("useA2uiCatalogJson");
  return React.useMemo(() => kitCatalogJson({ appFunctions: functions, appComponents: components }), [functions, components]);
}

/* ── Inside the provider ── */

/** A string that changes only when names or specs change, not when an inline `run` is a new closure. */
function specShape(input: Record<string, AppFunctionInput | undefined> | undefined): string {
  if (!input) return "";
  return JSON.stringify(Object.entries(input).map(([k, v]) => [k, !v ? null : typeof v === "function" ? 1 : { ...v, run: 1 }]));
}

/** Same functions, each `run` calling the latest one, so a table built once keeps working with fresh closures. */
function wrapRuns(ref: React.RefObject<Record<string, AppFunctionInput | undefined> | undefined>): Record<string, AppFunctionInput | undefined> {
  const out: Record<string, AppFunctionInput | undefined> = {};
  for (const [name, v] of Object.entries(ref.current ?? {})) {
    if (!v) continue;
    const run: AppFunction["run"] = (args) => {
      const now = ref.current?.[name];
      if (now) (typeof now === "function" ? now : now.run)(args);
    };
    out[name] = typeof v === "function" ? run : { ...v, run };
  }
  return out;
}

/** Builds the provider for a platform: `useBuiltins` implements Kit's functions with that platform's Kit. */
export function makeA2uiProvider(useBuiltins: (connections: A2uiConnections) => A2uiBuiltins, Shell: React.ComponentType<{ children: React.ReactNode; overlay?: React.ReactNode }>) {
  return function A2uiProvider({ children, components, functions, navigate, goBack }: A2uiProviderProps) {
    const builtins = useBuiltins({ navigate, goBack });
    const [registered, setRegistered] = React.useState(() => new Map<symbol, Record<string, AppFunctionInput | undefined>>());

    // Built-ins and the provider's functions, with runs that always reach the latest closures.
    const builtinRuns = React.useRef(builtins.runs);
    builtinRuns.current = builtins.runs;
    const provided = React.useRef(functions);
    provided.current = functions;
    const builtinNames = Object.keys(builtins.runs).sort().join(",");
    const providedShape = specShape(functions);

    const table = React.useMemo(() => {
      const kit: Record<string, AppFunctionInput> = {};
      for (const name of builtinNames ? builtinNames.split(",") : []) kit[name] = (args) => builtinRuns.current[name]?.(args);
      const merged: Record<string, AppFunctionInput | undefined> = { ...kit, ...wrapRuns(provided) };
      for (const fns of registered.values()) Object.assign(merged, fns);
      return createAppFunctions(merged);
      // providedShape stands for `functions`: rebuild when names or specs change, not on every inline closure.
    }, [builtinNames, providedShape, registered]);

    const specs = React.useMemo(() => Object.fromEntries((components ?? []).map(({ render: _r, ...spec }) => [spec.name, spec])), [components]);
    const renderers = React.useMemo(() => Object.fromEntries((components ?? []).map((c) => [c.name, c.render])) as Catalog, [components]);

    // Processors follow the registry: connect() gives the current state at once, the effect pushes changes.
    const processors = React.useRef(new Set<MessageProcessor>());
    const current = React.useRef({ table, specs, openUrl: builtins.openUrl });
    current.current = { table, specs, openUrl: builtins.openUrl };
    const apply = React.useCallback((p: MessageProcessor) => {
      p.setAppFunctions(current.current.table);
      p.setAppComponents(current.current.specs);
      if (!p.options.openUrl && current.current.openUrl) p.options.openUrl = current.current.openUrl;
    }, []);
    React.useEffect(() => {
      for (const p of processors.current) apply(p);
    }, [table, specs, apply]);
    const connect = React.useCallback(
      (p: MessageProcessor) => {
        apply(p);
        processors.current.add(p);
        return () => void processors.current.delete(p);
      },
      [apply],
    );
    const register = React.useCallback((key: symbol, fns: Record<string, AppFunctionInput | undefined> | undefined) => {
      setRegistered((prev) => {
        const next = new Map(prev);
        if (fns) next.set(key, fns);
        else next.delete(key);
        return next;
      });
    }, []);

    const value = React.useMemo<Registry>(() => ({ functions: table, components: specs, renderers, connect, register }), [table, specs, renderers, connect, register]);
    return (
      <A2uiContext.Provider value={value}>
        <Shell overlay={builtins.overlay}>{children}</Shell>
      </A2uiContext.Provider>
    );
  };
}
