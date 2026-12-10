// RFC 6901 JSON pointers over plain objects and arrays.

const unescape = (s: string) => s.replace(/~1/g, "/").replace(/~0/g, "~");

export function parsePointer(pointer: string): string[] {
  if (pointer === "" || pointer === "/") return [];
  if (!pointer.startsWith("/")) throw new Error(`"${pointer}" is not an absolute JSON pointer.`);
  return pointer.slice(1).split("/").map(unescape);
}

/** Joins a relative path to a base: ("/items/2", "name") → "/items/2/name"; absolute paths are returned as is. */
export function resolvePath(path: string, base = "/"): string {
  if (path.startsWith("/")) return path;
  const b = base.endsWith("/") ? base.slice(0, -1) : base;
  return path === "" ? b || "/" : `${b}/${path}`;
}

export function getAt(root: unknown, pointer: string): unknown {
  let node: unknown = root;
  for (const key of parsePointer(pointer)) {
    if (node === null || typeof node !== "object") return undefined;
    node = (node as Record<string, unknown>)[key];
  }
  return node;
}

/** Writes `value` at `pointer`, creating objects (or arrays for numeric keys) on the way; `undefined` removes the key. */
export function setAt(root: Record<string, unknown>, pointer: string, value: unknown): Record<string, unknown> {
  const keys = parsePointer(pointer);
  if (!keys.length) return (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const copy = Array.isArray(root) ? ([...root] as unknown as Record<string, unknown>) : { ...root };
  let node: Record<string, unknown> = copy;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    const next = node[k];
    const child = next && typeof next === "object" ? (Array.isArray(next) ? [...next] : { ...next }) : /^\d+$/.test(keys[i + 1]) ? [] : {};
    node[k] = child;
    node = child as Record<string, unknown>;
  }
  const last = keys[keys.length - 1];
  if (value === undefined) {
    if (Array.isArray(node)) node.splice(Number(last), 1);
    else delete node[last];
  } else node[last] = value;
  return copy;
}
