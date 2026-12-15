// A2UI v1.0 types (https://a2ui.org/specification/v1.0-a2ui/). v0.9.1 messages are converted to this shape on arrival.

export const BASIC_CATALOG_ID = "https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json";
/** v0.9.1 names its basic catalog two ways; both are accepted and treated as the v1.0 basic catalog. */
export const LEGACY_BASIC_CATALOG_IDS = [
  "https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json",
  "https://a2ui.org/specification/v0_9_1/catalogs/basic/catalog.json",
];

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export type DataBinding = { "@path": string };
export type FunctionCall = { "@call": string; args?: Record<string, unknown> };
export type Dynamic<T> = T | DataBinding | FunctionCall;

export type ChildList = string[] | { path: string; componentId: string };

export interface Action {
  event?: { name: string; context?: Record<string, unknown> };
  /** v1.0 lets an action call a renderer function (openUrl) instead of sending an event. */
  functionCall?: FunctionCall;
  userMessage?: Dynamic<string>;
}

export interface CheckRule {
  condition: Dynamic<boolean>;
  message?: string;
}

export interface Component {
  id: string;
  component: string;
  "@catalogId"?: string;
  "@accessibility"?: { label?: Dynamic<string>; description?: Dynamic<string>; live?: "off" | "polite" | "assertive"; hidden?: Dynamic<boolean> };
  "@checks"?: CheckRule[];
  weight?: number;
  [property: string]: unknown;
}

export interface Surface {
  id: string;
  catalogId: string;
  components: Map<string, Component>;
  data: Record<string, unknown>;
  sendDataModel: boolean;
  /** Protocol version the surface was created with ("1.0" or "v0.9.1"); replies use the same version. */
  version: string;
  /** Bumped on every change; React reads it through useSyncExternalStore. */
  revision: number;
}

/** Where a component sits: inside a template, relative paths resolve against `base`, and @index is `index`. */
export interface Scope {
  base: string;
  index?: number;
}

export type AgentMessage =
  | { version: string; createSurface: { surfaceId: string; catalogId?: string; sendDataModel?: boolean; components?: Component[]; dataModel?: Record<string, unknown>; theme?: unknown } }
  | { version: string; updateComponents: { surfaceId: string; components: Component[] } }
  | { version: string; updateDataModel: { surfaceId: string; path?: string; value?: unknown } }
  | { version: string; deleteSurface: { surfaceId: string } }
  | { version: string; callRendererFunction: { surfaceId?: string; functionCallId: string; callFunction: { "@call": string; catalogId: string; args?: Record<string, unknown> } } };

export interface ActionMessage {
  version: string;
  action: { name: string; surfaceId: string; sourceComponentId: string; timestamp: string; context: Record<string, unknown>; userMessage?: string };
}

export interface ErrorMessage {
  version: string;
  error: { code: string; message: string; surfaceId?: string; path?: string };
}

/** The answer to the agent's callRendererFunction: always sent, with a value or an error. */
export interface RendererFunctionResponseMessage {
  version: string;
  rendererFunctionResponse: { functionCallId: string; value?: unknown; error?: { code: string; message: string } };
}

export type RendererMessage = ActionMessage | ErrorMessage | RendererFunctionResponseMessage;

export interface ValidationResult {
  valid: boolean;
  message?: string;
}
