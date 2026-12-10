// Builds the Expo web bundle (or reuses E2E_DIST), serves it, and opens it in Chromium.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright-core";

const appDir = new URL("..", import.meta.url).pathname;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".ttf": "font/ttf", ".svg": "image/svg+xml" };

export async function start() {
  let dist = process.env.E2E_DIST;
  if (!dist) {
    dist = mkdtempSync(join(tmpdir(), "kit-expo-web-"));
    const build = spawnSync("pnpm", ["exec", "expo", "export", "--platform", "web", "--output-dir", dist], { cwd: appDir, env: { ...process.env, CI: "1" }, encoding: "utf8" });
    if (build.status !== 0) throw new Error(`expo export failed:\n${build.stdout}\n${build.stderr}`);
  }
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
    let file = join(dist, path);
    if (!existsSync(file) || !extname(file)) file = join(dist, "index.html");
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();

  /** Opens the app and collects everything the page reports as an error. */
  async function open({ colorScheme = "light", viewport = { width: 430, height: 900 } } = {}) {
    const context = await browser.newContext({ colorScheme, viewport });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message.slice(0, 300)}`));
    page.on("console", (m) => {
      if (m.type() === "error" || (m.type() === "warning" && /Warning:|React/.test(m.text()))) errors.push(`console ${m.type()}: ${m.text().slice(0, 300)}`);
    });
    page.on("requestfailed", (r) => errors.push(`request failed: ${r.url()}`));
    await page.goto(url, { waitUntil: "networkidle" });
    await page.getByText("Kit UI", { exact: true }).first().waitFor();
    return { page, errors, close: () => context.close() };
  }

  return { url, open, close: async () => { await browser.close(); server.close(); } };
}
