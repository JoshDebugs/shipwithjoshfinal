// Render the Lab covers (2400×1500, lossless WebP) into public/assets/lab/<id>-cover.webp.
// 3x keeps them sharp as the big hero on each project page; the cards get scaled copies.
//
//   npm run covers                    every project in lib/data/ai-projects.ts
//   npm run covers -- memo crashlab   only these ids
//   npm run covers -- --out /tmp/x    write somewhere else, e.g. to compare first
//
// Needs Google Chrome (or CHROME_PATH) and cwebp (`brew install webp`). Chrome runs headless
// with a throwaway profile and is driven over the DevTools protocol using Node's built-in
// fetch and WebSocket (Node 22+), so there's nothing to install.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { labProjects } from "../../lib/data/ai-projects.ts";
import { COVERS } from "./covers.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const args = process.argv.slice(2);
const outAt = args.indexOf("--out");
const outDir = outAt >= 0 ? path.resolve(args[outAt + 1] ?? fail("--out needs a folder")) : path.join(ROOT, "public/assets/lab");
const ids = args.filter((a, i) => !a.startsWith("--") && (outAt < 0 || i !== outAt + 1));

const unknown = ids.filter((id) => !labProjects.some((p) => p.id === id));
if (unknown.length) fail(`Not in lib/data/ai-projects.ts: ${unknown.join(", ")}`);

const chrome = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!chrome) fail("Google Chrome not found. Install it or set CHROME_PATH.");
try {
  execFileSync("cwebp", ["-version"], { stdio: "ignore" });
} catch {
  fail("cwebp not found. Install it with `brew install webp`.");
}

// Geist, inlined so the page needs nothing from disk or the network.
const geist = readFileSync(path.join(ROOT, "node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2")).toString("base64");
const page = (cover, name) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Geist";font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${geist}) format("woff2")}
html,body{margin:0;width:800px;height:500px;overflow:hidden;background:${cover.bg}}
svg{position:absolute;inset:0;width:800px;height:500px}
.name{position:absolute;left:41px;bottom:36px;font:600 72px/.9 "Geist",sans-serif;letter-spacing:-.045em;white-space:nowrap;color:${cover.fg}}
</style></head><body><svg viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg">${cover.art(cover.bg)}</svg><div class="name">${escapeHtml(name)}.</div></body></html>`;

mkdirSync(outDir, { recursive: true });
const work = mkdtempSync(path.join(tmpdir(), "lab-covers-"));
const profile = path.join(work, "profile");
const browser = spawn(chrome, [
  "--headless", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  // a fresh profile on macOS otherwise asks the keychain for Chrome's storage key
  "--use-mock-keychain",
  "--disable-background-networking", "--disable-sync", "--disable-extensions", "--disable-component-update",
  `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
], { stdio: "ignore" });

let cdp;
try {
  const port = await until(() => readFileSync(path.join(profile, "DevToolsActivePort"), "utf8").split("\n")[0], 20_000, "Chrome didn't start");
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  cdp = await connect(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await cdp.send("Page.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 800, height: 500, deviceScaleFactor: 3, mobile: false });

  for (const project of labProjects.filter((p) => ids.length === 0 || ids.includes(p.id))) {
    const cover = COVERS[project.id];
    if (!cover) {
      console.warn(`skip ${project.id}: no art yet in scripts/lab-covers/covers.mjs`);
      continue;
    }
    const html = path.join(work, `${project.id}.html`);
    const png = path.join(work, `${project.id}.png`);
    const webp = path.join(outDir, `${project.id}-cover.webp`);
    writeFileSync(html, page(cover, project.name));

    const loaded = cdp.next("Page.loadEventFired");
    await cdp.send("Page.navigate", { url: pathToFileURL(html).href });
    await loaded;
    // wait for Geist and two frames, so the name is never captured in a fallback font
    await cdp.send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))", awaitPromise: true });
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(png, Buffer.from(data, "base64"));
    execFileSync("cwebp", ["-quiet", "-lossless", "-z", "9", png, "-o", webp]);

    const src = `/assets/lab/${project.id}-cover.webp`;
    const hint = project.image === src ? "" : `  (set image: "${src}" in lib/data/ai-projects.ts)`;
    console.log(`✓ ${webp.startsWith(ROOT + path.sep) ? path.relative(ROOT, webp) : webp}${hint}`);
  }
} finally {
  cdp?.close();
  await new Promise((done) => {
    browser.once("exit", done);
    browser.kill();
    setTimeout(done, 3000);
  });
  rmSync(work, { recursive: true, force: true });
}

/** A minimal DevTools-protocol client: send() resolves with the result, next() with the next event. */
function connect(url) {
  const ws = new WebSocket(url);
  const pending = new Map();
  const waiting = new Map();
  let id = 0;
  ws.addEventListener("message", ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method && waiting.has(msg.method)) {
      waiting.get(msg.method)(msg.params);
      waiting.delete(msg.method);
    }
  });
  const timed = (promise, label) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(`Chrome timed out on ${label}`)), 20_000).unref())]);
  return new Promise((resolve, reject) => {
    ws.addEventListener("error", () => reject(new Error("Couldn't connect to Chrome")));
    ws.addEventListener("open", () => resolve({
      send: (method, params = {}) => timed(new Promise((res, rej) => {
        pending.set(++id, { resolve: res, reject: rej });
        ws.send(JSON.stringify({ id, method, params }));
      }), method),
      next: (event) => timed(new Promise((res) => waiting.set(event, res)), event),
      close: () => ws.close(),
    }));
  });
}

async function until(read, ms, message) {
  const end = Date.now() + ms;
  for (;;) {
    try {
      const value = read();
      if (value) return value;
    } catch {}
    if (Date.now() > end) throw new Error(message);
    await new Promise((r) => setTimeout(r, 100));
  }
}

function escapeHtml(s) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
