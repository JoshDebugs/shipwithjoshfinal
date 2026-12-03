// Re-capture the live-site screenshots used by the home page's Work section into
// public/assets/work/<name>.webp. Run it when a site changes:
//
//   npm run shots                     every shot below
//   npm run shots -- hollywood-site   only this one
//   npm run shots -- --out /tmp/x     write somewhere else, e.g. to compare first
//
// Needs Google Chrome (or CHROME_PATH) and cwebp (`brew install webp`). Chrome runs headless
// with a throwaway profile, driven over the DevTools protocol with Node's built-in fetch and
// WebSocket (Node 22+), the same way as scripts/lab-covers/render.mjs. Nothing to install.
//
// Not captured here (made once, by hand):
//   lazybull-workbench.webp  the options workbench, from the team's July 2026 capture
//                            (lazybull.us now opens behind an 18+ consent box)
//   fnf-box.webp             the real best-selling box, from public/assets/fragsnflavs1.png
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const SHOTS = [
  {
    name: "fnf-storefront",
    url: "https://www.fragsnflavs.com/",
  },
  {
    name: "hollywood-site",
    url: "https://www.thehollywood.in/",
    // Guests, children among them, are in the hero photo. Blur every photo before the
    // capture so nobody can be identified; the logo, type and booking bar stay sharp.
    css: `video, img { filter: blur(22px) saturate(1.15) !important; transform: scale(1.08); }
      img[src*="logo" i], img[alt*="logo" i] { filter: none !important; transform: none !important; }`,
  },
];

const args = process.argv.slice(2);
const outAt = args.indexOf("--out");
const outDir = outAt >= 0 ? path.resolve(args[outAt + 1] ?? fail("--out needs a folder")) : path.join(ROOT, "public/assets/work");
const names = args.filter((a, i) => !a.startsWith("--") && (outAt < 0 || i !== outAt + 1));
const unknown = names.filter((n) => !SHOTS.some((s) => s.name === n));
if (unknown.length) fail(`Unknown shot: ${unknown.join(", ")}. Known: ${SHOTS.map((s) => s.name).join(", ")}`);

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

mkdirSync(outDir, { recursive: true });
const work = mkdtempSync(path.join(tmpdir(), "work-shots-"));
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
  // 1440×900 CSS pixels at 2×, the desktop viewport the section is designed around
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });

  for (const shot of SHOTS.filter((s) => names.length === 0 || names.includes(s.name))) {
    const png = path.join(work, `${shot.name}.png`);
    const webp = path.join(outDir, `${shot.name}.webp`);

    const loaded = cdp.next("Page.loadEventFired");
    await cdp.send("Page.navigate", { url: shot.url });
    await loaded;
    // let hero media, fonts and entrance animations settle
    await sleep(4000);
    if (shot.css) {
      await cdp.send("Runtime.evaluate", {
        expression: `(() => { const s = document.createElement("style"); s.textContent = ${JSON.stringify(shot.css)}; document.head.append(s); })()`,
      });
      await sleep(1200);
    }
    await cdp.send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))", awaitPromise: true });
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(png, Buffer.from(data, "base64"));
    // 2000px wide covers the largest display size (about 1100 CSS px) on a 2× screen
    execFileSync("cwebp", ["-quiet", "-q", "82", "-resize", "2000", "0", png, "-o", webp]);
    console.log(`✓ ${webp.startsWith(ROOT + path.sep) ? path.relative(ROOT, webp) : webp}  (${shot.url})`);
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
  const timed = (promise, label) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error(`Chrome timed out on ${label}`)), 45_000).unref())]);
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
    await sleep(100);
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
