#!/usr/bin/env node
// Builds a shadcn registry from a component package, so another project can run
//   npx shadcn@latest add https://<host>/r/button.json        (web)
//   npx shadcn@latest add https://<host>/r/native/button.json (React Native, react-native-reusables layout)
// Output: <package>/registry/{registry.json, r/*.json, CATALOG.md}
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export const TARGETS = {
  web: { pkg: "packages/ui", namespace: "@kit", title: "Kit UI (web)" },
  native: { pkg: "packages/ui-native", namespace: "@kit-native", title: "Kit UI (React Native)" },
};

const IGNORE_DEPS = new Set(["react", "react-dom", "react-native"]);


export function packageName(spec) {
  if (spec.startsWith(".")) return null;
  const parts = spec.split("/");
  return spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

/** Rewrite package-relative imports to the shadcn aliases the CLI understands. */
export function rewriteImports(src) {
  return src
    .replace(/from "\.\.\/lib\/utils"/g, 'from "@/lib/utils"')
    .replace(/from "\.\.\/lib\/([\w-]+)"/g, 'from "@/lib/$1"')
    .replace(/from "\.\/([\w-]+)"/g, 'from "@/components/ui/$1"');
}

export function buildItem(file, src, namespace, descriptions = {}) {
  const name = basename(file).replace(/\.tsx?$/, "");
  const imports = [...src.matchAll(/(?:import|export)[^"']*from\s+["']([^"']+)["']/g)].map((m) => m[1]);
  const dependencies = [...new Set(imports.map(packageName).filter((p) => p && !IGNORE_DEPS.has(p)))].sort();
  const registryDependencies = [
    ...new Set(
      imports.flatMap((i) => {
        if (i === "../lib/utils") return [`${namespace}/utils`];
        const m = /^\.\/([\w-]+)$/.exec(i);
        return m ? [`${namespace}/${m[1]}`] : [];
      }),
    ),
  ].sort();
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:ui",
    title: name.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" "),
    description: descriptions[name] ?? "",
    dependencies,
    registryDependencies,
    files: [{ path: `components/ui/${name}.tsx`, type: "registry:ui", content: rewriteImports(src) }],
  };
}

export function buildRegistry(target) {
  const cfg = TARGETS[target];
  if (!cfg) throw new Error(`Unknown target "${target}" (web | native)`);
  const pkgDir = join(root, cfg.pkg);
  const compDir = join(pkgDir, "src", "components");
  const descriptions = JSON.parse(readFileSync(join(pkgDir, "registry-descriptions.json"), "utf8"));
  const files = readdirSync(compDir).filter((f) => /\.tsx?$/.test(f)).sort();
  const missing = files.map((f) => f.replace(/\.tsx?$/, "")).filter((n) => !descriptions[n]);
  if (missing.length) throw new Error(`Add a description to ${cfg.pkg}/registry-descriptions.json for: ${missing.join(", ")}`);
  const items = files.map((f) => buildItem(f, readFileSync(join(compDir, f), "utf8"), cfg.namespace, descriptions));

  const utilsSrc = readFileSync(join(pkgDir, "src", "lib", "utils.ts"), "utf8");
  const utilsDeps = [...utilsSrc.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => packageName(m[1])).filter((p) => p && !IGNORE_DEPS.has(p));
  items.unshift({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "utils",
    type: "registry:lib",
    title: "Utils",
    description: "cn() with tailwind-merge taught the token text styles and shadows, plus shared focus / state-layer classes.",
    dependencies: [...new Set(utilsDeps)].sort(),
    registryDependencies: [],
    files: [{ path: "lib/utils.ts", type: "registry:lib", content: utilsSrc }],
  });

  const out = join(pkgDir, "registry");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "r"), { recursive: true });
  for (const item of items) writeFileSync(join(out, "r", `${item.name}.json`), `${JSON.stringify(item, null, 2)}\n`);
  const index = {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: cfg.namespace.replace(/^@/, ""),
    homepage: "https://example.com",
    items: items.map(({ files, ...rest }) => ({ ...rest, files: files.map(({ content, ...f }) => f) })),
  };
  writeFileSync(join(out, "registry.json"), `${JSON.stringify(index, null, 2)}\n`);
  const catalog = [
    `# ${cfg.title} catalog`,
    "",
    "One line per item. Add with `npx shadcn@latest add <registry-url>/r/<name>.json`, or configure",
    `\`"registries": { "${cfg.namespace}": "<registry-url>/r/{name}.json" }\` in components.json and run \`npx shadcn@latest add ${cfg.namespace}/<name>\`.`,
    "",
    "| Item | Description | Needs |",
    "|---|---|---|",
    ...items.map((i) => `| \`${i.name}\` | ${i.description} | ${[...i.registryDependencies, ...i.dependencies].map((d) => `\`${d}\``).join(", ") || "-"} |`),
    "",
  ].join("\n");
  writeFileSync(join(out, "CATALOG.md"), catalog);
  return items;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const target = process.argv[2] ?? "web";
  const items = buildRegistry(target);
  console.log(`registry (${target}): ${items.length} items -> ${TARGETS[target].pkg}/registry`);
}
