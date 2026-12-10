// Runs every story test (render, play, axe contrast) in each theme × mode × density: 3 × 2 × 3 = 18 runs.
// Usage: pnpm --filter @kit/storybook test:stories:matrix [theme] [mode] [density]   (any argument narrows the matrix)
import { spawnSync } from "node:child_process";
import { tokens } from "@kit/tokens";

const [theme, mode, density] = process.argv.slice(2);
const themes = theme ? [theme] : Object.keys(tokens.themes);
const modes = mode ? [mode] : ["light", "dark"];
const densities = density ? [density] : Object.keys(tokens.density).filter((d) => !d.startsWith("$"));

const failed = [];
for (const t of themes) {
  for (const m of modes) {
    for (const d of densities) {
      const label = `${t} / ${m} / ${d}`;
      const run = spawnSync("pnpm", ["exec", "vitest", "run", "--project=storybook"], {
        env: { ...process.env, VITE_KIT_THEME: t, VITE_KIT_MODE: m, VITE_KIT_DENSITY: d },
        encoding: "utf8",
      });
      const summary = /Tests\s+(.*)/.exec(run.stdout.replace(/\x1b\[[0-9;]*m/g, ""))?.[1] ?? "no summary";
      console.log(`${run.status === 0 ? "PASS" : "FAIL"} ${label}: ${summary}`);
      if (run.status !== 0) failed.push({ label, out: run.stdout });
    }
  }
}
for (const f of failed) console.log(`\n--- ${f.label} ---\n${f.out.replace(/\x1b\[[0-9;]*m/g, "").split("\n").filter((l) => /FAIL|Expected the HTML|^"|Fix (any|all)/.test(l)).slice(0, 30).join("\n")}`);
process.exit(failed.length ? 1 : 0);
