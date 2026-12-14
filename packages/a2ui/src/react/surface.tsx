// Shared by the web and native renderers: walks a surface's component tree and hands each node to the catalog.
import * as React from "react";
import { toBoolean, toText } from "../core/functions.ts";
import type { MessageProcessor } from "../core/processor.ts";
import type { Action, ChildList, Component, Scope } from "../core/types.ts";

export interface RenderContext {
  processor: MessageProcessor;
  surfaceId: string;
  scope: Scope;
  /** Resolved values of dynamic properties. */
  value: (v: unknown) => unknown;
  string: (v: unknown) => string;
  number: (v: unknown) => number | undefined;
  boolean: (v: unknown) => boolean;
  strings: (v: unknown) => string[];
  /** Renders one child by id, in the current template scope. */
  child: (id: unknown) => React.ReactNode;
  /** Renders a static or template child list. */
  children: (list: unknown) => React.ReactNode[];
  /** Runs a Button action (sends the event to the agent, or calls openUrl). */
  run: (action: Action | undefined, sourceId: string) => void;
  /** Writes an input's value into the data model when the property is a binding. */
  write: (property: unknown, value: unknown) => void;
  /** Messages of the component's failing @checks. */
  failedChecks: (node: Component) => string[];
}

export interface NodeProps {
  node: Component;
  ctx: RenderContext;
}

export type Catalog = Record<string, React.ComponentType<NodeProps>>;

const MAX_DEPTH = 64;

/** A property that is a binding can be edited: inputs keep local state only for literal values. */
export function useInputValue<T>(ctx: RenderContext, property: unknown, read: (v: unknown) => T): [T, (next: T) => void] {
  const bound = !!property && typeof property === "object" && "@path" in (property as object);
  const [local, setLocal] = React.useState<T>(() => read(property));
  const value = bound ? read(property) : local;
  const set = React.useCallback(
    (next: T) => {
      if (bound) ctx.write(property, next);
      else setLocal(next);
    },
    [bound, ctx, property],
  );
  return [value, set];
}

interface TreeProps {
  processor: MessageProcessor;
  surfaceId: string;
  catalog: Catalog;
  /** Drawn for a component id that has not arrived yet (streaming) or an unknown type. */
  Placeholder: React.ComponentType<{ id: string; reason: "missing" | "unknown" | "cycle"; type?: string }>;
}

function makeContext(tree: TreeProps, scope: Scope, path: string[]): RenderContext {
  const { processor, surfaceId } = tree;
  const value = (v: unknown) => processor.evaluate(surfaceId, v, scope);
  const ctx: RenderContext = {
    processor,
    surfaceId,
    scope,
    value,
    string: (v) => toText(value(v)),
    number: (v) => {
      const r = value(v);
      const n = typeof r === "number" ? r : typeof r === "string" && r.trim() !== "" ? Number(r) : NaN;
      return Number.isNaN(n) ? undefined : n;
    },
    boolean: (v) => toBoolean(value(v)),
    strings: (v) => {
      const r = value(v);
      return Array.isArray(r) ? r.map(toText) : r === undefined || r === null || r === "" ? [] : [toText(r)];
    },
    child: (id) => (typeof id === "string" ? <Node key={id} tree={tree} id={id} scope={scope} path={path} /> : null),
    children: (list) => {
      const l = list as ChildList | undefined;
      if (Array.isArray(l)) return l.map((id) => <Node key={id} tree={tree} id={id} scope={scope} path={path} />);
      if (l && typeof l === "object" && typeof l.path === "string" && typeof l.componentId === "string") {
        return processor.templateScopes(surfaceId, l.path, scope).map((s) => <Node key={s.base} tree={tree} id={l.componentId} scope={s} path={path} />);
      }
      return [];
    },
    run: (action, sourceId) => action && processor.dispatch(surfaceId, sourceId, action, scope),
    write: (property, v) => processor.write(surfaceId, property, v, scope),
    failedChecks: (node) => processor.failedChecks(surfaceId, node, scope),
  };
  return ctx;
}

function Node({ tree, id, scope, path }: { tree: TreeProps; id: string; scope: Scope; path: string[] }) {
  const { Placeholder } = tree;
  if (path.includes(`${id}@${scope.base}`) || path.length > MAX_DEPTH) return <Placeholder id={id} reason="cycle" />;
  const node = tree.processor.getSurface(tree.surfaceId)?.components.get(id);
  if (!node) return <Placeholder id={id} reason="missing" />;
  const Comp = tree.catalog[node.component];
  if (!Comp) return <Placeholder id={id} reason="unknown" type={node.component} />;
  const ctx = makeContext(tree, scope, [...path, `${id}@${scope.base}`]);
  if (node["@accessibility"]?.hidden !== undefined && ctx.boolean(node["@accessibility"].hidden)) return null;
  return <Comp node={node} ctx={ctx} />;
}

export interface SurfaceProps {
  processor: MessageProcessor;
  surfaceId: string;
}

/** Re-renders whenever the processor changes, and draws the surface from its "root" component. */
export function useSurfaceTree(props: SurfaceProps & { catalog: Catalog; Placeholder: TreeProps["Placeholder"] }) {
  const { processor, surfaceId } = props;
  React.useSyncExternalStore(processor.subscribe, processor.getRevision, processor.getRevision);
  const surface = processor.getSurface(surfaceId);
  if (!surface) return null;
  return <Node tree={props} id="root" scope={{ base: "/" }} path={[]} />;
}

/** Flex values for the Row / Column / List enums. */
export const JUSTIFY = { start: "flex-start", center: "center", end: "flex-end", spaceBetween: "space-between", spaceAround: "space-around", spaceEvenly: "space-evenly", stretch: "space-between" } as const;
export const ALIGN = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch" } as const;

/** Basic catalog icon names → lucide icon names (both renderers import from their lucide package). */
export const ICON_NAMES = {
  accountCircle: "CircleUserRound", add: "Plus", arrowBack: "ArrowLeft", arrowForward: "ArrowRight", attachFile: "Paperclip",
  calendarToday: "CalendarDays", call: "Phone", camera: "Camera", check: "Check", close: "X", delete: "Trash2", download: "Download",
  edit: "Pencil", event: "CalendarCheck", error: "CircleAlert", expandLess: "ChevronUp", expandMore: "ChevronDown", fastForward: "FastForward", favorite: "Heart", favoriteOff: "HeartOff",
  folder: "Folder", help: "CircleHelp", home: "House", info: "Info", locationOn: "MapPin", lock: "Lock", lockOpen: "LockOpen",
  mail: "Mail", menu: "Menu", moreVert: "EllipsisVertical", moreHoriz: "Ellipsis", notificationsOff: "BellOff", notifications: "Bell",
  pause: "Pause", payment: "CreditCard", person: "User", phone: "Smartphone", photo: "Image", play: "Play", print: "Printer",
  refresh: "RefreshCw", rewind: "Rewind", search: "Search", send: "Send", settings: "Settings", share: "Share2",
  shoppingCart: "ShoppingCart", skipNext: "SkipForward", skipPrevious: "SkipBack", star: "Star", starHalf: "StarHalf", starOff: "StarOff",
  stop: "Square", upload: "Upload", visibility: "Eye", visibilityOff: "EyeOff", volumeDown: "Volume1", volumeMute: "VolumeX",
  volumeOff: "VolumeOff", volumeUp: "Volume2", warning: "TriangleAlert",
} as const;

/** Media URLs: only http(s), data: and relative paths (spec). */
export const safeMediaUrl = (url: string) => (/^(https?:|data:)/i.test(url) || (!/^[a-z][a-z0-9+.-]*:/i.test(url) && url !== "") ? url : undefined);

/** Functions a component's @checks call: a TextField checked with `email` gets the e-mail keyboard. */
export function checkFunctions(node: Component): Set<string> {
  const found = new Set<string>();
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      const call = (v as { "@call"?: unknown })["@call"];
      if (typeof call === "string") found.add(call);
      Object.values(v).forEach(walk);
    }
  };
  walk(node["@checks"]);
  return found;
}

/** Slider "steps" is the number of intervals between min and max. */
export const stepOf = (min: number, max: number, steps?: number) => (steps && steps > 0 ? (max - min) / steps : 1);
