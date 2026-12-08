#!/usr/bin/env node
// Usage: kit-check [paths…] [--strict-sizes] [--json] [--no-case-rule] [--max-warnings=N]
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { createChecker, formatFindings } from "../scripts/check.mjs";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const paths = args.filter((a) => !a.startsWith("--"));
const maxWarnings = Number((args.find((a) => a.startsWith("--max-warnings=")) ?? "=Infinity").split("=")[1]);
const EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mdx", ".css"]);
const SKIP = new Set(["node_modules", "dist", ".next", ".expo", "build", "storybook-static", ".turbo", "coverage", "ios", "android"]);

function* walk(p) {
  const st = statSync(p);
  if (st.isFile()) {
    if (EXT.has(extname(p)) && !/\.(test|spec|d)\.[jt]sx?$/.test(p)) yield p;
    return;
  }
  for (const entry of readdirSync(p)) {
    if (SKIP.has(entry) || entry.startsWith(".")) continue;
    yield* walk(join(p, entry));
  }
}

const { checkSource } = createChecker(undefined, {
  strictSizes: flags.has("--strict-sizes"),
  caseTransform: !flags.has("--no-case-rule"),
});

const findings = [];
for (const root of paths.length ? paths : ["src"]) {
  for (const file of walk(root)) findings.push(...checkSource(readFileSync(file, "utf8"), file));
}

const errors = findings.filter((f) => f.level === "error").length;
const warnings = findings.length - errors;
if (flags.has("--json")) console.log(JSON.stringify(findings, null, 2));
else if (findings.length) console.log(formatFindings(findings));
console.log(`\nkit-check: ${errors} error(s), ${warnings} warning(s)`);
process.exit(errors > 0 || warnings > maxWarnings ? 1 : 0);
